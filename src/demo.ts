import {
  dayMinutes, defaultGuard, guardReceipt, guardRoster, isPriority, minutes, notices, priorities, shift, slotText, time,
  urgentReceipt, workerName, type Day, type GuardSettings, type NoticeType, type Slot, type WorkerId,
} from './scenarios'
import { findPlan, findSlots, free, planValid, simTime, startOf, type Availability, type Plan } from './planning'

type Message = { from: 'agent' | 'client' | 'worker'; text: string; to?: WorkerId }
type Event = { at: number; text: string }
export const labels = {
  incoming: 'Pendiente de aceptar', negotiating: 'Coordinando por WhatsApp', routing: 'Requiere gestión prioritaria',
  awaitGuard: 'En espera del trabajador de guardia', review: 'Pendiente de aprobación', confirmed: 'Cita confirmada',
  travelling: 'En camino', arrived: 'Llegada registrada', working: 'En intervención', finished: 'Finalizado', rejected: 'Rechazado',
}
export type Phase = keyof typeof labels
export type Demo = {
  type: NoticeType; phase: Phase; duration: number; worker: WorkerId | 'auto'; messages: Message[];
  offer?: Slot; conventional?: Slot; appointment?: Slot; calls: number; history: Event[];
  receivedAt: number; receiptMinute: number; arrivedAt?: number; closedAt?: number; deadlineLogged?: boolean;
  plan?: Plan; guardWorker?: WorkerId; responseBy?: number; tried: WorkerId[];
}
export type Workspace = { active: NoticeType; cases: Record<NoticeType, Demo>; guard: GuardSettings }
export type Action =
  | { type: 'accept' | 'reject' | 'call' | 'approve' | 'return' | 'retry' | 'reorganize' | 'simulateTimeout' }
  | { type: 'duration'; delta: number }
  | { type: 'worker'; worker: Demo['worker'] }
  | { type: 'reply'; text: string }
  | { type: 'modify'; slot: Slot }
  | { type: 'advance'; actor: WorkerId }
  | { type: 'guardReply'; actor: WorkerId; accepted: boolean }

export type WorkspaceAction =
  | { type: 'reset' }
  | { type: 'tick' }
  | { type: 'select'; notice: NoticeType }
  | { type: 'settings'; settings: GuardSettings }
  | { type: 'case'; notice: NoticeType; action: Action }

const log = (state: Demo, at: number, text: string): Demo => ({ ...state, history: [...state.history, { at, text }] })
const withMessage = (state: Demo, from: Message['from'], text: string, to?: WorkerId): Demo =>
  ({ ...state, messages: [...state.messages, { from, text, to }] })

export function initialWorkspace(now: number, guard = defaultGuard): Workspace {
  function make(type: NoticeType): Demo {
    const notice = notices[type]
    const state: Demo = {
      type, phase: 'incoming', duration: notice.duration, worker: 'auto', messages: [], calls: 0, tried: [],
      receivedAt: now, receiptMinute: type === 'guard' ? guardReceipt(guard) : urgentReceipt,
      history: [{ at: now, text: 'Aviso recibido de ' + notice.origin }],
    }
    if (type !== 'guard') return state
    return withMessage(log(state, now, 'Alerta nocturna enviada con prioridad a oficina y a ' + workerName(guard.primary)),
      'worker', `Guardia DASEF · Nuevo aviso ${notice.id}. Oficina revisará la solicitud de cobertura.`, guard.primary)
  }
  return { active: 'normal', cases: { normal: make('normal'), urgent: make('urgent'), guard: make('guard'), diy: make('diy'), direct: make('direct') }, guard }
}

export const suggested = (state: Demo, workspace: Workspace, now: number) => isPriority(state.type)
  ? findPlan(state.type === 'guard' ? { ...state, guardWorker: state.worker === 'auto' ? workspace.guard.primary : state.worker } : state, workspace, now)?.slot
  : findSlots({ days: [0, 1], ...shift }, state, workspace).optimized

export function deadline(state: Demo) {
  return isPriority(state.type) ? state.receivedAt + priorities[state.type] * minutes : undefined
}

export function remainingText(ms: number) {
  const seconds = Math.max(0, Math.ceil(ms / 1000))
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(unit => String(unit).padStart(2, '0')).join(':')
}

export function serviceRisk(state: Demo, workspace: Workspace, now: number) {
  const by = deadline(state)
  if (by === undefined || state.arrivedAt !== undefined || state.closedAt !== undefined || now >= by) return false
  if (state.phase === 'routing' || (state.phase === 'review' && !planValid(state, workspace, now))) return true
  const current = simTime(state, now)
  const travel = state.plan?.travel ?? 0
  if (state.phase === 'confirmed' && state.appointment && current + travel > startOf(state.appointment)) return true
  return by - now <= (state.type === 'urgent' ? 45 : Math.max(30, workspace.guard.responseMinutes * 2)) * minutes
}

export const virtualClock = (clock: number) => time(Math.floor(clock) % dayMinutes)

const normalize = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
function parseAvailability(text: string): Availability | undefined {
  const selected: Day[] = []
  if (/\b(lunes|hoy|(?:el|dia) 14)\b/.test(text)) selected.push(0)
  if (/\b(martes|(?:el|dia) 15)\b/.test(text) || /^(?:(?:puedo|podria|me va bien)\s+)?manana\b/.test(text) || /\bmanana por la (tarde|manana)\b/.test(text)) selected.push(1)
  const afternoon = /\btarde\b/.test(text)
  const morning = /\bpor la manana\b|\bantes del mediodia\b/.test(text)
  const clock = '(\\d{1,2})(?:[:.](\\d{2}))?(?!\\d|[:.]\\d)'
  const range = text.match(new RegExp(`\\b(?:de|entre)\\s+(?:las?\\s+)?${clock}\\s*(?:h)?\\s*(?:a|y|hasta|–|-)\\s*(?:las?\\s+)?${clock}`))
  const lower = text.match(new RegExp(`\\b(?:despues de|a partir de|desde)\\s+(?:las?\\s+)?${clock}`))
  const exact = text.match(new RegExp(`\\ba las?\\s+${clock}`))
  const upper = text.match(new RegExp(`\\b(?:antes de|hasta)\\s+(?:las?\\s+)?${clock}`))
  if (!selected.length && !afternoon && !morning && !range && !lower && !upper && !exact && !/\bcualquier hora\b/.test(text)) return
  const toMinutes = (hour: string, mins?: string) => {
    const h = Number(hour)
    const m = Number(mins ?? 0)
    if (h > 23 || m > 59) return Number.NaN
    return (afternoon && h < 12 ? h + 12 : h) * 60 + m
  }
  return {
    days: selected.length ? selected : [0, 1],
    exact: exact && !range ? toMinutes(exact[1], exact[2]) : undefined,
    from: Math.max(shift.from, range ? toMinutes(range[1], range[2]) : lower ? toMinutes(lower[1], lower[2]) : afternoon ? 900 : shift.from),
    until: Math.min(shift.until, range ? toMinutes(range[3], range[4]) : upper ? toMinutes(upper[1], upper[2]) : morning ? 780 : shift.until),
  }
}

function reply(state: Demo, text: string, workspace: Workspace, now: number): Demo {
  const message = normalize(text.trim()).replace(/^[¿¡]+/, '')
  const updated = withMessage(state, 'client', text.trim())
  const availability = parseAvailability(message)
  const refuses = /\b(no|imposible|otro|otra|cambiar|excepto|salvo|pero|siempre que|solo si)\b/.test(message)
  const unavailable = /\b(miercoles|jueves|viernes|sabado|domingo|pasado manana|semana que viene|el dia \d+)\b/.test(message) && !/\bel dia (14|15)\b/.test(message)
  const agrees = /^(si\b|vale\b|de acuerdo\b|perfecto\b|confirmo\b|me viene bien\b|me va bien\b|me encaja\b)/.test(message)
  if (state.offer && !availability && agrees && !refuses) {
    return withMessage(log({ ...updated, phase: 'review' }, now, 'El cliente dio conformidad. Propuesta remitida a oficina.'), 'agent',
      'Gracias. Traslado su conformidad a oficina. Le enviaré la confirmación cuando el responsable apruebe la cita.')
  }
  if (availability && !unavailable && !/\b(no puedo|no estoy|excepto|salvo)\b|\b(lunes|martes|hoy|manana) no\b/.test(message)) {
    const { conventional, optimized: offer } = findSlots(availability, state, workspace)
    const result = offer ? log({ ...updated, offer, conventional }, now, 'Agenda consultada. Franja propuesta por WhatsApp.') : { ...updated, offer, conventional }
    return withMessage(result, 'agent', offer
      ? `He consultado la agenda. Podemos acudir el ${slotText(offer).toLowerCase()}. ¿Le viene bien?`
      : 'No encuentro un hueco suficiente en esa franja. ¿Podría indicarme otro día u horario?')
  }
  if (unavailable) return withMessage({ ...updated, offer: undefined, conventional: undefined }, 'agent',
    'Para este expediente tengo agendas del lunes 14 y martes 15. ¿Qué franja le viene bien en esos días?')
  return withMessage({ ...updated, offer: refuses ? undefined : state.offer, conventional: refuses ? undefined : state.conventional }, 'agent', state.offer && !refuses
    ? '¿Le viene bien la franja propuesta? También puede indicarme otro horario.'
    : '¿Qué día y franja le vienen bien? Por ejemplo, el lunes por la tarde o el martes de 10 a 12.')
}

function priorityPlan(state: Demo, workspace: Workspace, now: number, reorganize = false): Demo {
  const plan = findPlan(state, workspace, now, reorganize)
  const updated = log({ ...state, plan, offer: plan?.slot, phase: plan ? 'review' : 'routing' }, now, plan
    ? `Propuesta prioritaria para ${workerName(plan.slot.worker)}: llegada prevista a las ${time(plan.slot.start)}${plan.move ? ' con cambio en agenda' : ''}.`
    : 'Alerta a oficina: sin una intervención viable dentro del plazo.')
  return reorganize && plan && !plan.move ? log(updated, now, 'La mejor opción disponible mantiene la agenda actual.') : updated
}

function requestGuard(state: Demo, workspace: Workspace, now: number): Demo {
  const order = guardRoster(workspace.guard)
  const preferred = state.worker
  const roster = preferred === 'auto' ? order : [preferred, ...order.filter(id => id !== preferred)]
  const person = roster.find(id => !state.tried.includes(id))
  const by = deadline(state)!
  if (!person || now >= by) {
    return withMessage(log({ ...state, phase: 'routing', guardWorker: undefined, responseBy: undefined, plan: undefined, offer: undefined }, now,
      'Escalado al responsable: cobertura de guardia pendiente.'), 'agent', 'El responsable está revisando la cobertura de guardia. Le mantendremos informado.')
  }
  const responseBy = Math.min(now + workspace.guard.responseMinutes * minutes, by)
  return withMessage(log({ ...state, phase: 'awaitGuard', guardWorker: person, tried: [...state.tried, person], responseBy, plan: undefined, offer: undefined },
    now, `Solicitud de guardia enviada a ${workerName(person)}. Espera máxima: ${workspace.guard.responseMinutes} min.`),
    'worker', `Aviso prioritario ${notices.guard.id} · Confirma en la app si puedes cubrir la guardia en ${notices.guard.address}.`, person)
}

function missGuard(state: Demo, workspace: Workspace, now: number, reason: string) {
  const updated = requestGuard(log(state, now, `${workerName(state.guardWorker!)} · ${reason}`), workspace, now)
  return updated.phase === 'awaitGuard'
    ? withMessage(updated, 'agent', 'DASEF está coordinando un relevo de guardia. Le comunicaremos la asignación cuando esté aprobada.')
    : updated
}

export function nextStep(state: Demo) {
  switch (state.phase) {
    case 'confirmed': return { phase: 'travelling', label: 'Marcar en camino' } as const
    case 'travelling': return isPriority(state.type)
      ? { phase: 'arrived', label: 'Confirmar llegada' } as const : { phase: 'working', label: 'Iniciar intervención' } as const
    case 'arrived': return { phase: 'working', label: 'Iniciar intervención' } as const
    case 'working': return { phase: 'finished', label: 'Finalizar trabajo' } as const
  }
}

function confirm(state: Demo, slot: Slot, now: number): Demo {
  const notice = notices[state.type]
  const priority = isPriority(state.type)
  const confirmed = log({ ...state, phase: 'confirmed', appointment: slot }, now,
    `Oficina aprobó ${priority ? 'la asignación prioritaria' : 'la cita'} para ${workerName(slot.worker)}.`)
  const updated = withMessage(withMessage(confirmed, 'agent', priority
    ? `Oficina ha asignado su aviso a ${workerName(slot.worker)}. Llegada estimada: ${slotText(slot).split(', ')[0].toLowerCase()} a las ${time(slot.start)}. Le avisaremos cuando inicie el desplazamiento.`
    : `Cita confirmada para el ${slotText(slot).toLowerCase()}. Le atenderá ${workerName(slot.worker)}.`),
  'worker', `${workerName(slot.worker)}, tienes ${priority ? 'una intervención prioritaria' : 'una intervención confirmada'} el ${slotText(slot).toLowerCase()} en ${notice.address}. Aviso ${notice.id}.`, slot.worker)
  const move = state.plan?.move
  if (!move) return updated
  const text = `Agenda reorganizada: ${move.id} pasa a las ${time(move.to.start)}.`
  return withMessage(log(updated, now, text), 'worker', text, move.to.worker)
}

function reduceCase(state: Demo, action: Action, workspace: Workspace, now: number): Demo {
  const notice = notices[state.type]
  switch (action.type) {
    case 'duration': return state.phase === 'incoming'
      ? log({ ...state, duration: Math.max(15, Math.min(120, state.duration + action.delta)) }, now, 'Duración estimada ajustada en oficina.') : state
    case 'worker': {
      if (!['incoming', 'routing'].includes(state.phase) && !(state.phase === 'review' && state.type === 'urgent')) return state
      const updated = log({ ...state, worker: action.worker }, now, action.worker === 'auto' ? 'Propuesta automática activada.' : 'Preferencia de oficina: ' + workerName(action.worker))
      return state.type === 'urgent' && state.phase !== 'incoming' ? priorityPlan(updated, workspace, now) : updated
    }
    case 'call': return state.phase === 'incoming'
      ? log({ ...state, calls: state.calls + 1 }, now, 'Llamada simulada a ' + notice.phone) : state
    case 'reject': return state.phase === 'incoming' ? log({ ...state, phase: 'rejected', closedAt: now }, now, 'Oficina rechazó el aviso.') : state
    case 'accept': {
      if (state.phase !== 'incoming') return state
      const accepted = log(state, now, 'Oficina aceptó el aviso.')
      if (isPriority(state.type)) {
        const contacted = withMessage(accepted, 'agent', `Hola, ${notice.customer}. DASEF está gestionando su ${state.type === 'guard' ? 'aviso de guardia' : 'aviso urgente'}. Le informaremos cuando oficina asigne al trabajador y cuando éste inicie el desplazamiento.`)
        return state.type === 'guard' ? requestGuard(contacted, workspace, now) : priorityPlan(contacted, workspace, now)
      }
      return withMessage({ ...accepted, phase: 'negotiating' }, 'agent',
        `Hola, ${notice.customer}. Soy el asistente de DASEF. Tenemos su aviso por «${notice.title}». ¿Qué día y franja le vienen bien para la visita?`)
    }
    case 'reply': return state.phase === 'negotiating' && action.text.trim() ? reply(state, action.text.slice(0, 240), workspace, now) : state
    case 'return': {
      if (state.phase !== 'review') return state
      const returned = log({ ...state, offer: undefined, conventional: undefined, plan: undefined }, now, 'Oficina devolvió la propuesta.')
      if (state.type === 'guard') return requestGuard(returned, workspace, now)
      if (state.type === 'urgent') return { ...returned, phase: 'routing' }
      return withMessage({ ...returned, phase: 'negotiating' }, 'agent', 'Oficina me pide revisar la propuesta. ¿Podría indicarme otra franja que le venga bien?')
    }
    case 'modify': {
      if (state.phase !== 'review' || !state.offer || isPriority(state.type) || !free(action.slot, workspace, state.type)) return state
      const { slot } = action
      const updated = log({ ...state, offer: slot, duration: slot.duration, worker: slot.worker }, now, 'Oficina modificó la propuesta.')
      if (slot.day === state.offer.day && slot.start === state.offer.start && slot.duration === state.offer.duration) return updated
      return withMessage({ ...updated, phase: 'negotiating' }, 'agent',
        `Necesitamos ajustar la visita al ${slotText(slot).toLowerCase()}. ¿Le viene bien este nuevo horario?`)
    }
    case 'approve':
      if (state.phase !== 'review' || !state.offer) return state
      if (isPriority(state.type)) return planValid(state, workspace, now) ? confirm(state, state.offer, now) : state
      return free(state.offer, workspace, state.type) ? confirm(state, state.offer, now) : state
    case 'retry':
      if (!['routing', 'review'].includes(state.phase)) return state
      if (state.type === 'urgent') return priorityPlan(state, workspace, now)
      if (state.type === 'guard') return state.phase === 'review' ? priorityPlan(state, workspace, now) : requestGuard({ ...state, tried: [] }, workspace, now)
      return state
    case 'reorganize': return state.type === 'urgent' && ['review', 'routing'].includes(state.phase) ? priorityPlan(state, workspace, now, true) : state
    case 'simulateTimeout': return state.phase === 'awaitGuard' ? missGuard(state, workspace, now, 'Sin respuesta (simulación de oficina).') : state
    case 'guardReply': {
      if (state.phase !== 'awaitGuard' || state.guardWorker !== action.actor) return state
      if (!action.accepted) return missGuard(state, workspace, now, 'Rechazó la solicitud de guardia.')
      const accepted = log({ ...state, responseBy: undefined }, now, `${workerName(action.actor)} aceptó cubrir la guardia. Pendiente de aprobación de oficina.`)
      const result = priorityPlan(accepted, workspace, now)
      return result.plan ? result : requestGuard(result, workspace, now)
    }
    case 'advance': {
      const next = nextStep(state)
      if (!next || state.appointment?.worker !== action.actor) return state
      const updated = log({ ...state, phase: next.phase }, now, `${workerName(action.actor)} · ${labels[next.phase]}.`)
      if (next.phase === 'travelling' && isPriority(state.type)) return withMessage(updated, 'agent', `${workerName(action.actor)} ya está en camino hacia ${notice.address}.`)
      if (next.phase === 'arrived') {
        const met = now <= deadline(state)!
        return withMessage(log({ ...updated, arrivedAt: now }, now, met ? 'Llegada dentro del plazo.' : 'Llegada fuera de plazo.'), 'agent',
          `${workerName(action.actor)} ha registrado su llegada.`)
      }
      return updated
    }
  }
}

function tick(state: Demo, workspace: Workspace, now: number) {
  const by = deadline(state)
  if (by === undefined || state.arrivedAt !== undefined || state.closedAt !== undefined) return state
  const updated = now > by && !state.deadlineLogged ? log({ ...state, deadlineLogged: true }, now, 'Alerta a oficina: plazo vencido sin llegada registrada.') : state
  return updated.phase === 'awaitGuard' && updated.responseBy !== undefined && now >= updated.responseBy
    ? missGuard(updated, workspace, now, 'Sin respuesta dentro del tiempo configurado.') : updated
}

export function reduceDemo(workspace: Workspace, action: WorkspaceAction, now: number): Workspace {
  if (action.type === 'reset') return initialWorkspace(now, workspace.guard)
  if (action.type === 'select') return workspace.active === action.notice ? workspace : { ...workspace, active: action.notice }
  if (action.type === 'settings') {
    const current = workspace.cases.guard
    if (current.phase !== 'incoming') return workspace
    const settings = action.settings
    if (!Number.isInteger(settings.start) || !Number.isInteger(settings.end) || settings.start === settings.end ||
      settings.start < 0 || settings.end < 0 || settings.start >= dayMinutes || settings.end >= dayMinutes ||
      !Number.isInteger(settings.responseMinutes) || settings.responseMinutes < 1 || settings.responseMinutes > 60) return workspace
    const updated = log({ ...current, receiptMinute: guardReceipt(settings) }, now, 'Oficina ajustó el horario provisional y el escalado de guardia.')
    const alert = current.guardWorker !== settings.primary && workspace.guard.primary !== settings.primary
      ? withMessage(updated, 'worker', `Turno actualizado · Eres titular de guardia para ${notices.guard.id}.`, settings.primary) : updated
    return { ...workspace, guard: settings, cases: { ...workspace.cases, guard: alert } }
  }
  if (action.type === 'tick') {
    const urgent = tick(workspace.cases.urgent, workspace, now)
    const guard = tick(workspace.cases.guard, workspace, now)
    return urgent === workspace.cases.urgent && guard === workspace.cases.guard ? workspace : { ...workspace, cases: { ...workspace.cases, urgent, guard } }
  }
  const current = workspace.cases[action.notice]
  const synchronized = tick(current, workspace, now)
  const updated = reduceCase(synchronized, action.action, workspace, now)
  return updated === current ? workspace : { ...workspace, cases: { ...workspace.cases, [action.notice]: updated } }
}
