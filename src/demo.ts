import { noticeKey } from './navigation'
import {
  appointmentDays, dayMinutes, defaultGuard, guardReceipt, guardRoster, isPriority, minutes, notices, priorities, shift, slotText, time,
  urgentReceipt, workerName, type Day, type GuardSettings, type NoticeType, type Point, type Slot, type WorkerId,
} from './scenarios'
import { approach, availability, canClaim, distance, validReport, workerPosition, type WorkReport } from './field'
import { findPlan, findSlots, free, planValid, simTime, startOf, type Availability, type Plan } from './planning'

type Message = { from: 'agent' | 'client' | 'worker' | 'office' | 'manager'; text: string; at?: number; to?: WorkerId; card?: { from: Point; km: number; eta: number; duration: number; at: number } }
type Event = { at: number; text: string }
export const labels = {
  incoming: 'Disponible', negotiating: 'Coordinando por WhatsApp', routing: 'Requiere gestión prioritaria',
  awaitGuard: 'En espera del trabajador de guardia', review: 'Pendiente de aprobación', confirmed: 'Cita confirmada',
  travelling: 'En camino', arrived: 'Llegada registrada', working: 'En intervención', pendingClose: 'Pendiente de cierre', finished: 'Cerrado', rejected: 'Rechazado',
}
export type Phase = keyof typeof labels
export type Demo = {
  type: NoticeType; phase: Phase; duration: number; worker: WorkerId | 'auto'; messages: Message[];
  offer?: Slot; conventional?: Slot; appointment?: Slot; calls: number; history: Event[];
  receivedAt: number; receiptMinute: number; arrivedAt?: number; closedAt?: number; deadlineLogged?: boolean;
  plan?: Plan; guardWorker?: WorkerId; responseBy?: number; tried: WorkerId[];
  guardRiskAlerted?: boolean; guardWorkStartedAt?: number; departedAt?: number;
  departurePoint?: Point; reservedBy?: WorkerId;
  report?: WorkReport; summaryDueAt?: number; summarySentAt?: number; acceptedAt?: number; assignedAt?: number; workStartedAt?: number; workEndedAt?: number;
}
export type Workspace = { active: NoticeType; cases: Record<NoticeType, Demo>; guard: GuardSettings }
export type Action =
  | { type: 'accept'; worker?: WorkerId }
  | { type: 'reject' | 'call' | 'approve' | 'return' | 'retry' | 'reorganize' | 'simulateTimeout' }
  | { type: 'duration'; delta: number }
  | { type: 'worker'; worker: Demo['worker'] }
  | { type: 'reply'; text: string }
  | { type: 'modify'; slot: Slot }
  | { type: 'advance'; actor: WorkerId }
  | { type: 'claim'; actor: WorkerId }
  | { type: 'close'; actor: WorkerId; report: WorkReport }
  | { type: 'guardReply'; actor: WorkerId; accepted: boolean }

export type WorkspaceAction =
  | { type: 'reset' }
  | { type: 'tick' }
  | { type: 'summaryTime'; minute: number }
  | { type: 'select'; notice: NoticeType }
  | { type: 'settings'; settings: GuardSettings }
  | { type: 'case'; notice: NoticeType; action: Action }

const log = (state: Demo, at: number, text: string): Demo => ({ ...state, history: [...state.history, { at, text }] })
const withMessage = (state: Demo, from: Message['from'], text: string, to?: WorkerId, at?: number): Demo =>
  ({ ...state, messages: [...state.messages, { from, text, to, at }] })

function notifyWorker(state: Demo, worker: WorkerId, workspace: Workspace, now: number): Demo {
  const metrics = approach(workspace, state, worker, now)
  const messages = [...state.messages]
  const last = messages.length - 1
  messages[last] = { ...messages[last], card: { from: metrics.from, km: metrics.km, eta: metrics.eta, duration: state.duration, at: now } }
  return { ...state, messages }
}

function received(type: NoticeType, now: number, receiptMinute = urgentReceipt): Demo {
  return {
    type, phase: 'incoming', duration: notices[type].duration, worker: 'auto', messages: [], calls: 0, tried: [],
    receivedAt: now, receiptMinute, history: [{ at: now, text: 'Aviso recibido de ' + notices[type].origin }],
  }
}

export function initialWorkspace(now: number, guard = defaultGuard): Workspace {
  const cases = { normal: received('normal', now), urgent: received('urgent', now), guard: received('guard', now, guardReceipt(guard)),
    diy: received('diy', now), direct: received('direct', now) }
  const workspace: Workspace = { active: 'normal', cases, guard }
  return { ...workspace, cases: { ...cases, guard: requestGuard(cases.guard, workspace, now) } }
}

export const suggested = (state: Demo, workspace: Workspace, now: number) => isPriority(state.type)
  ? findPlan(state, workspace, now)?.slot
  : findSlots({ days: [0, 1], ...shift }, state, workspace).optimized

export function deadline(state: Demo) {
  return isPriority(state.type) && state.receivedAt !== undefined ? state.receivedAt + priorities[state.type] * minutes : undefined
}

export function remainingText(ms: number) {
  const seconds = Math.max(0, Math.ceil(ms / 1000))
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(unit => String(unit).padStart(2, '0')).join(':')
}

export function serviceRisk(state: Demo, workspace: Workspace, now: number) {
  const by = deadline(state)
  if (by === undefined || state.arrivedAt !== undefined || state.closedAt !== undefined || now >= by) return false
  if (state.type === 'guard') return state.phase === 'routing' || guardAtRisk(state, workspace, now)
  if (state.phase === 'routing' || (state.phase === 'review' && !planValid(state, workspace, now))) return true
  const current = simTime(state, now)
  const travel = state.plan?.travel ?? 0
  if (state.phase === 'confirmed' && state.appointment && current + travel > startOf(state.appointment)) return true
  return by - now <= 45 * minutes
}

export const virtualClock = (clock: number) => time(Math.floor(clock) % dayMinutes)

const normalize = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
function parseAvailability(text: string): Availability | undefined {
  const selected: Day[] = []
  appointmentDays.forEach((day, index) => {
    const named = new RegExp(`\\b(${day.name}|(?:el|dia) ${day.date})\\b`).test(text)
    const relative = index === 0 ? /\bhoy\b/.test(text)
      : /^(?:(?:puedo|podria|me va bien)\s+)?manana\b/.test(text) || /\bmanana por la (tarde|manana)\b/.test(text)
    if (named || relative) selected.push(index as Day)
  })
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

function escalateGuard(state: Demo, now: number, message: string) {
  return withMessage(log(state, now, message), 'office', message, undefined, now)
}

function requestGuard(state: Demo, workspace: Workspace, now: number): Demo {
  const person = guardRoster(workspace.guard).find(id => !state.tried.includes(id))
  const by = deadline(state)!
  if (!person || now >= by) {
    return escalateGuard({ ...state, phase: 'routing', guardWorker: undefined, responseBy: undefined }, now,
      `Escalado excepcional · ${notices.guard.id}: se requiere cobertura de guardia.`)
  }
  const responseBy = Math.min(now + workspace.guard.responseMinutes * minutes, by)
  const pending: Demo = { ...state, phase: 'awaitGuard', guardWorker: person, tried: [...state.tried, person], responseBy }
  return notifyWorker(withMessage(log(pending, now, `Aviso enviado exclusivamente a ${workerName(person)}${state.tried.length ? ' como relevo autorizado' : ', titular del turno'}.`),
    'worker', `Guardia DASEF · ${notices.guard.id} · ${notices.guard.title} · ${notices.guard.address}. Acepta directamente desde la app.`, person, now), person, workspace, now)
}

function missGuard(state: Demo, workspace: Workspace, now: number, reason: string) {
  return requestGuard(log(state, now, `${workerName(state.guardWorker!)} · ${reason}`), workspace, now)
}

export function canConfigureGuard(state: Demo) {
  return state.phase === 'awaitGuard' && state.tried.length === 1 && !state.guardRiskAlerted
}

function guardAtRisk(state: Demo, workspace: Workspace, now: number) {
  const remaining = deadline(state)! - now
  if (state.arrivedAt !== undefined || state.closedAt !== undefined) return false
  if (state.phase === 'awaitGuard') return remaining <= workspace.guard.riskMinutes * minutes
  if (state.phase === 'confirmed' || state.phase === 'travelling') {
    const travel = (state.plan?.travel ?? 0) * minutes
    const pendingTravel = Math.max(0, travel - (state.departedAt === undefined ? 0 : now - state.departedAt))
    return remaining <= Math.max(workspace.guard.riskMinutes * minutes, pendingTravel)
  }
  return false
}

export function guardTickDue(state: Demo, workspace: Workspace, now: number) {
  return (state.responseBy !== undefined && now >= state.responseBy) ||
    (!state.guardRiskAlerted && guardAtRisk(state, workspace, now))
}

export function nextStep(state: Demo) {
  switch (state.phase) {
    case 'confirmed': return { phase: 'travelling', label: 'Marcar en camino' } as const
    case 'travelling': return { phase: 'arrived', label: 'Confirmar llegada' } as const
    case 'arrived': return { phase: 'working', label: 'Iniciar intervención' } as const
    case 'working': return { phase: 'pendingClose', label: 'Finalizar trabajo' } as const
  }
}

function confirm(state: Demo, slot: Slot, workspace: Workspace, now: number): Demo {
  const notice = notices[state.type]
  const priority = isPriority(state.type)
  const confirmed = log({ ...state, phase: 'confirmed', appointment: slot, assignedAt: now, reservedBy: undefined }, now,
    `${state.type === 'urgent' && state.reservedBy ? workerName(slot.worker) + ' aceptó' : 'Oficina aprobó'} ${priority ? 'la asignación prioritaria' : 'la cita'} para ${workerName(slot.worker)}.`)
  const updated = notifyWorker(withMessage(withMessage(confirmed, 'agent', priority
    ? `DASEF ha asignado su aviso a ${workerName(slot.worker)}. Llegada estimada: ${slotText(slot).split(', ')[0].toLowerCase()} a las ${time(slot.start)}. Le avisaremos cuando inicie el desplazamiento.`
    : `Cita confirmada para el ${slotText(slot).toLowerCase()}. Le atenderá ${workerName(slot.worker)}.`),
  'worker', `${workerName(slot.worker)}, tienes ${priority ? 'una intervención prioritaria' : 'una intervención confirmada'} el ${slotText(slot).toLowerCase()} en ${notice.address}. Aviso ${notice.id}.`, slot.worker, now), slot.worker, workspace, now)
  const move = state.plan?.move
  if (!move) return updated
  const text = `Agenda reorganizada: ${move.id} pasa a las ${time(move.to.start)}.`
  return withMessage(log(updated, now, text), 'worker', text, move.to.worker)
}

function reduceCase(state: Demo, action: Action, workspace: Workspace, now: number): Demo {
  const notice = notices[state.type]
  switch (action.type) {
    case 'claim': {
      if (!canClaim(workspace, state, action.actor, now)) return state
      const reserved = withMessage(log({ ...state, worker: action.actor, reservedBy: action.actor, acceptedAt: now, assignedAt: now }, now,
        workerName(action.actor) + ' reservó el aviso.'), 'office', `${workerName(action.actor)} ha cogido el aviso ${notice.id} · ${notice.title}.`, undefined, now)
      if (state.type === 'urgent') {
        const plan = findPlan(reserved, workspace, now)
        return plan ? confirm({ ...reserved, plan, offer: plan.slot }, plan.slot, workspace, now) : state
      }
      return notifyWorker(withMessage(withMessage({ ...reserved, phase: 'negotiating' }, 'agent',
        `Hola, ${notice.customer}. DASEF está preparando su visita por «${notice.title}». ¿Qué día y franja le vienen bien?`),
        'worker', `Has reservado ${notice.id}. La cita se concertará por WhatsApp y oficina aprobará la propuesta.`, action.actor, now), action.actor, workspace, now)
    }
    case 'close': {
      if (state.phase !== 'pendingClose' || state.appointment?.worker !== action.actor || !validReport(action.report)) return state
      const closed = log({ ...state, phase: 'finished', closedAt: now, report: action.report }, now, 'Parte completado y cerrado por ' + workerName(action.actor))
      return state.type === 'guard' ? { ...closed, summaryDueAt: summaryDue(now, workspace.guard.summaryAt) } : closed
    }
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
      if (state.type === 'guard' || state.phase !== 'incoming' ||
        action.worker && !availability(workspace, state, action.worker, now)) return state
      const accepted = log({ ...state, worker: action.worker ?? state.worker, acceptedAt: now }, now, 'Oficina aceptó el aviso.')
      if (isPriority(state.type)) {
        const contacted = withMessage(accepted, 'agent', `Hola, ${notice.customer}. DASEF está gestionando su aviso urgente. Le informaremos cuando oficina asigne al trabajador y cuando éste inicie el desplazamiento.`)
        return priorityPlan(contacted, workspace, now)
      }
      return withMessage({ ...accepted, phase: 'negotiating' }, 'agent',
        `Hola, ${notice.customer}. Soy el asistente de DASEF. Tenemos su aviso por «${notice.title}». ¿Qué día y franja le vienen bien para la visita?`)
    }
    case 'reply': return state.phase === 'negotiating' && action.text.trim() ? reply(state, action.text.slice(0, 240), workspace, now) : state
    case 'return': {
      if (state.phase !== 'review') return state
      const returned = log({ ...state, offer: undefined, conventional: undefined, plan: undefined }, now, 'Oficina devolvió la propuesta.')
      if (state.type === 'guard') return state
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
      if (state.type === 'guard' || state.phase !== 'review' || !state.offer) return state
      if (isPriority(state.type)) return planValid(state, workspace, now) ? confirm(state, state.offer, workspace, now) : state
      return free(state.offer, workspace, state.type) ? confirm(state, state.offer, workspace, now) : state
    case 'retry':
      if (!['routing', 'review'].includes(state.phase)) return state
      if (state.type === 'urgent') return priorityPlan(state, workspace, now)
      if (state.type === 'guard' && state.phase === 'routing' && now < deadline(state)!) return requestGuard({ ...state, tried: [], guardRiskAlerted: false }, workspace, now)
      return state
    case 'reorganize': return state.type === 'urgent' && ['review', 'routing'].includes(state.phase) ? priorityPlan(state, workspace, now, true) : state
    case 'simulateTimeout': return state.phase === 'awaitGuard' ? missGuard(state, workspace, now, 'Sin respuesta (simulación de oficina).') : state
    case 'guardReply': {
      if (state.phase !== 'awaitGuard' || state.guardWorker !== action.actor) return state
      if (!action.accepted) return missGuard(state, workspace, now, 'Rechazó la solicitud de guardia.')
      const plan = findPlan(state, workspace, now)
      if (!plan) return missGuard(state, workspace, now, 'No puede llegar dentro del plazo con la agenda actual.')
      const accepted = log({ ...state, phase: 'confirmed', acceptedAt: now, assignedAt: now, responseBy: undefined, plan, appointment: plan.slot, guardRiskAlerted: false },
        now, `${workerName(action.actor)} aceptó la guardia con autorización de su turno.`)
      return accepted
    }
    case 'advance': {
      const next = nextStep(state)
      if (!next || state.appointment?.worker !== action.actor) return state
      const updated = log({ ...state, phase: next.phase }, now, `${workerName(action.actor)} · ${labels[next.phase]}.`)
      if (next.phase === 'travelling') {
        const departed = { ...updated, departedAt: now, departurePoint: workerPosition(workspace, action.actor, now) }
        const travel = distance(departed.departurePoint, notice.location) > 0
        return state.type === 'guard' ? departed : withMessage(departed, 'agent', travel
          ? `${workerName(action.actor)} ya está en camino hacia ${notice.address}.`
          : `${workerName(action.actor)} ya está en la ubicación del aviso.`, undefined, now)
      }
      if (next.phase === 'arrived') {
        const met = deadline(state) === undefined || now <= deadline(state)!
        const arrived = log({ ...updated, arrivedAt: now }, now, met ? 'Llegada dentro del plazo.' : 'Llegada fuera de plazo.')
        return state.type === 'guard' ? arrived : withMessage(arrived, 'agent', `${workerName(action.actor)} ha registrado su llegada.`, undefined, now)
      }
      if (next.phase === 'working') return { ...updated, guardWorkStartedAt: state.type === 'guard' ? now : undefined, workStartedAt: now }
      return next.phase === 'pendingClose' ? { ...updated, workEndedAt: now } : updated
    }
  }
}

function notifyOffice(previous: Demo, next: Demo, now: number) {
  if (next.type === 'guard' || previous.phase === next.phase || !next.appointment) return next
  const notice = notices[next.type]
  const worker = workerName(next.appointment.worker)
  const updates: Partial<Record<Phase, string>> = {
    confirmed: `Asignación confirmada a ${worker} · ${slotText(next.appointment)}.`,
    travelling: next.departurePoint && distance(next.departurePoint, notice.location) === 0
      ? `${worker} ya está en la ubicación del aviso.` : `${worker} ha iniciado el desplazamiento.`,
    arrived: `${worker} ha llegado al destino.`,
    working: `${worker} ha iniciado la intervención.`,
    pendingClose: `${worker} ha finalizado el trabajo. Parte pendiente de cierre.`,
    finished: `Parte disponible. ${worker} ha cerrado la intervención.`,
  }
  const text = updates[next.phase]
  return text ? withMessage(next, 'office', `${notice.id} · ${text}`, undefined, now) : next
}

const updatedDeadlineText = (type: NoticeType) => type === 'guard'
  ? 'Plazo vencido sin llegada registrada.' : 'Alerta a oficina: plazo vencido sin llegada registrada.'

export function duringGuard(minute: number, settings: GuardSettings) {
  return settings.start > settings.end ? minute >= settings.start || minute < settings.end
    : minute >= settings.start && minute < settings.end
}

export function summaryDue(now: number, minute: number) {
  const date = new Date(now)
  date.setHours(Math.floor(minute / 60), minute % 60, 0, 0)
  if (date.getTime() < now) date.setDate(date.getDate() + 1)
  return date.getTime()
}

function summaryText(state: Demo) {
  const report = state.report!
  const arrival = state.arrivedAt === undefined ? 'Llegada sin registrar' : state.arrivedAt <= deadline(state)! ? 'Plazo cumplido' : 'Fuera de plazo'
  return `Resumen de guardia · ${notices.guard.id} · ${notices.guard.customer} · ${workerName(state.appointment!.worker)} · ${arrival} · Desplazamiento ${remainingText((state.arrivedAt ?? state.departedAt ?? 0) - (state.departedAt ?? 0))} · Trabajo real ${remainingText((state.workEndedAt ?? 0) - (state.workStartedAt ?? 0))} · ${report.notes} · Resultado: ${report.result} · Material: ${report.materials} · Recepción: ${new Date(state.receivedAt).toLocaleString('es-ES')} · Llegada: ${state.arrivedAt === undefined ? '—' : new Date(state.arrivedAt).toLocaleString('es-ES')} · Inicio: ${state.workStartedAt === undefined ? '—' : new Date(state.workStartedAt).toLocaleString('es-ES')} · Fin: ${state.workEndedAt === undefined ? '—' : new Date(state.workEndedAt).toLocaleString('es-ES')} · Cierre: ${new Date(state.closedAt!).toLocaleString('es-ES')} · ${report.photos.length} fotografías · ${report.signature ? 'Firma del cliente adjunta' : 'Sin firma: ' + report.justification}. Parte completo disponible en la app.`
}

function tick(state: Demo, workspace: Workspace, now: number) {
  if (state.type === 'guard' && state.report && !state.summarySentAt && state.summaryDueAt !== undefined && now >= state.summaryDueAt) {
    const clock = new Date(now)
    if (duringGuard(clock.getHours() * 60 + clock.getMinutes(), workspace.guard)) {
      return { ...state, summaryDueAt: summaryDue(now, workspace.guard.summaryAt) }
    }
    const text = summaryText(state)
    return withMessage(log({ ...state, summarySentAt: now }, now, text), 'manager', text, undefined, now)
  }
  const by = deadline(state)
  if (by === undefined || state.arrivedAt !== undefined || state.closedAt !== undefined) return state
  const updated = now > by && !state.deadlineLogged ? log({ ...state, deadlineLogged: true }, now, updatedDeadlineText(state.type)) : state
  if (updated.type !== 'guard') return updated
  if (updated.phase === 'awaitGuard' && updated.responseBy !== undefined && now >= updated.responseBy) {
    return missGuard(updated, workspace, now, 'Sin respuesta dentro del tiempo configurado.')
  }
  if (updated.guardRiskAlerted || !guardAtRisk(updated, workspace, now)) return updated
  const atRisk = { ...updated, guardRiskAlerted: true }
  if (atRisk.phase === 'awaitGuard') return missGuard(atRisk, workspace, now, 'Riesgo de incumplir el plazo de llegada.')
  return escalateGuard(atRisk, now, `Escalado excepcional · ${notices.guard.id}: riesgo de incumplir el plazo de llegada de ${workerName(atRisk.guardWorker!)}.`)
}

export function reduceDemo(workspace: Workspace, action: WorkspaceAction, now: number): Workspace {
  if (action.type === 'reset') return initialWorkspace(now, workspace.guard)
  if (action.type === 'select') return !noticeKey(action.notice) || workspace.active === action.notice ? workspace : { ...workspace, active: action.notice }
  if (action.type === 'summaryTime') {
    const minute = action.minute
    const inGuard = duringGuard(minute, workspace.guard)
    if (!Number.isInteger(minute) || minute < 0 || minute >= dayMinutes || inGuard) return workspace
    const state = workspace.cases.guard
    return { ...workspace, guard: { ...workspace.guard, summaryAt: minute },
      cases: { ...workspace.cases, guard: state.report && !state.summarySentAt ? { ...state, summaryDueAt: summaryDue(now, minute) } : state } }
  }
  if (action.type === 'settings') {
    const current = workspace.cases.guard
    if (!canConfigureGuard(current)) return workspace
    const settings = action.settings
    if (!Number.isInteger(settings.start) || !Number.isInteger(settings.end) || settings.start === settings.end ||
      settings.start < 0 || settings.end < 0 || settings.start >= dayMinutes || settings.end >= dayMinutes ||
      !Number.isInteger(settings.responseMinutes) || settings.responseMinutes < 1 || settings.responseMinutes > 60 ||
      !Number.isInteger(settings.riskMinutes) || settings.riskMinutes < 5 || settings.riskMinutes > 120 ||
      ![0, 1].includes(settings.receiptDay)) return workspace
    const guard = { ...settings, summaryAt: duringGuard(settings.summaryAt, settings) ? settings.end : settings.summaryAt }
    const configured = { ...workspace, guard }
    return { ...configured, cases: { ...workspace.cases, guard: requestGuard(received('guard', now, guardReceipt(settings)), configured, now) } }
  }
  if (action.type === 'tick') {
    const urgent = tick(workspace.cases.urgent, workspace, now)
    const guard = tick(workspace.cases.guard, workspace, now)
    return urgent === workspace.cases.urgent && guard === workspace.cases.guard ? workspace : { ...workspace, cases: { ...workspace.cases, urgent, guard } }
  }
  if (!noticeKey(action.notice)) return workspace
  const current = workspace.cases[action.notice]
  const synchronized = tick(current, workspace, now)
  const updated = notifyOffice(synchronized, reduceCase(synchronized, action.action, workspace, now), now)
  return updated === current ? workspace : { ...workspace, cases: { ...workspace.cases, [action.notice]: updated } }
}
