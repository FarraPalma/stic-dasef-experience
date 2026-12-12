export const claim = {
  id: 'SIN-2026-0482',
  insurer: 'Seguros Horizonte',
  customer: 'Laura Martín',
  address: 'C/ Río Júcar, 24 · 2.º B',
  area: 'Valencia',
  phone: '600 000 482',
  title: 'Filtración de agua en cocina',
  description: 'El cliente detecta humedad bajo el fregadero. La aseguradora solicita localizar el origen de la filtración y realizar una primera intervención.',
}

export const days = [
  { label: 'Lunes 14 de diciembre', short: 'Lun 14', word: 'lunes' },
  { label: 'Martes 15 de diciembre', short: 'Mar 15', word: 'martes' },
] as const

export const workers = [
  { id: 'marcos', name: 'Marcos Vidal', initials: 'MV', role: 'Fontanería', busy: [[0, 540, 630], [0, 690, 810], [1, 540, 600]] },
  { id: 'elena', name: 'Elena Ruiz', initials: 'ER', role: 'Mantenimiento', busy: [[0, 540, 660], [0, 900, 990], [1, 600, 720]] },
] as const

type WorkerId = typeof workers[number]['id']
type Day = 0 | 1
export const time = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
export const workerName = (id: WorkerId) => workers.find(worker => worker.id === id)!.name
export const durations = [15, 30, 45, 60, 75, 90, 105, 120]

export type Slot = { day: Day; start: number; duration: number; worker: WorkerId }
type Availability = { days: Day[]; from: number; until: number; exact?: number }
type Message = { from: 'agent' | 'client' | 'worker'; text: string }
export const labels = {
  incoming: 'Pendiente de aceptar', negotiating: 'Coordinando por WhatsApp', review: 'Pendiente de aprobación',
  confirmed: 'Cita confirmada', travelling: 'En camino', working: 'En intervención', finished: 'Finalizado', rejected: 'Rechazado',
}
type Phase = keyof typeof labels
export type Demo = {
  phase: Phase; duration: number; worker: WorkerId | 'auto'; messages: Message[];
  offer?: Slot; appointment?: Slot; calls: number;
}
export type Action =
  | { type: 'reset' | 'accept' | 'reject' | 'call' | 'approve' | 'return' | 'advance' }
  | { type: 'duration'; delta: number }
  | { type: 'worker'; worker: Demo['worker'] }
  | { type: 'reply'; text: string }
  | { type: 'modify'; slot: Slot }

export const initial: Demo = { phase: 'incoming', duration: 45, worker: 'auto', messages: [], calls: 0 }
const shift = { from: 540, until: 1080 }
export const slotText = (slot: Slot) => `${days[slot.day].label}, ${time(slot.start)}–${time(slot.start + slot.duration)}`
export const free = (slot: Slot) => {
  const worker = workers.find(person => person.id === slot.worker)
  return Boolean(worker && days[slot.day] && durations.includes(slot.duration) && slot.start % 15 === 0 &&
    slot.start >= shift.from && slot.start + slot.duration <= shift.until &&
    !worker.busy.some(([day, from, until]) => day === slot.day && slot.start < until && slot.start + slot.duration > from))
}

function findSlot(availability: Availability, state: Demo) {
  const candidates = state.worker === 'auto' ? workers : workers.filter(worker => worker.id === state.worker)
  for (const day of availability.days) {
    const first = availability.exact ?? Math.ceil(availability.from / 15) * 15
    const until = availability.exact === undefined ? availability.until : Math.min(availability.until, first + state.duration)
    for (let start = first; start >= availability.from && start + state.duration <= until; start += 15) {
      for (const worker of candidates) {
        const slot = { day, start, duration: state.duration, worker: worker.id }
        if (free(slot)) return slot
      }
    }
  }
}

export const suggested = (state: Demo) => findSlot({ days: [0, 1], ...shift }, state)

const normalize = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
function parseAvailability(text: string): Availability | undefined {
  const selected: Day[] = []
  if (/\b(lunes|hoy|(?:el|dia) 14)\b/.test(text)) selected.push(0)
  if (/\b(martes|(?:el|dia) 15)\b/.test(text) || /^(?:(?:puedo|podria|me va bien)\s+)?manana\b/.test(text) || /\bmanana por la (tarde|manana)\b/.test(text)) selected.push(1)
  const afternoon = /\btarde\b/.test(text)
  const morning = /\bpor la manana\b|\bantes del mediodia\b/.test(text)
  const clock = '(\\d{1,2})(?:[:.](\\d{2}))?(?![\\d:.])'
  const range = text.match(new RegExp(`\\b(?:de|entre)\\s+${clock}\\s*(?:h)?\\s*(?:a|y|hasta|–|-)\\s*${clock}`))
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
    exact: exact ? toMinutes(exact[1], exact[2]) : undefined,
    from: Math.max(shift.from, range ? toMinutes(range[1], range[2]) : lower ? toMinutes(lower[1], lower[2]) : afternoon ? 900 : shift.from),
    until: Math.min(shift.until, range ? toMinutes(range[3], range[4]) : upper ? toMinutes(upper[1], upper[2]) : morning ? 780 : shift.until),
  }
}

const withMessage = (state: Demo, from: Message['from'], text: string): Demo =>
  ({ ...state, messages: [...state.messages, { from, text }] })

function reply(state: Demo, text: string): Demo {
  const message = normalize(text.trim()).replace(/^[¿¡]+/, '')
  const updated = withMessage(state, 'client', text.trim())
  const availability = parseAvailability(message)
  const refuses = /\b(no|imposible|otro|otra|cambiar|excepto|salvo|pero|siempre que|solo si)\b/.test(message)
  const unavailable = /\b(miercoles|jueves|viernes|sabado|domingo|pasado manana|semana que viene|el dia \d+)\b/.test(message) && !/\bel dia (14|15)\b/.test(message)
  const agrees = /^(si\b|vale\b|de acuerdo\b|perfecto\b|confirmo\b|me viene bien\b|me va bien\b|me encaja\b)/.test(message)
  if (state.offer && !availability && agrees && !refuses) {
    return withMessage({ ...updated, phase: 'review' }, 'agent',
      'Gracias. Traslado su conformidad a oficina. Le enviaré la confirmación cuando el responsable apruebe la cita.')
  }
  if (availability && !unavailable && !/\b(no puedo|no estoy|excepto|salvo)\b|\b(lunes|martes|hoy|manana) no\b/.test(message)) {
    const offer = findSlot(availability, state)
    return withMessage({ ...updated, offer }, 'agent', offer
      ? `He consultado la agenda. Podemos acudir el ${slotText(offer).toLowerCase()}. ¿Le viene bien?`
      : 'No encuentro un hueco suficiente en esa franja. ¿Podría indicarme otro día u horario?')
  }
  if (unavailable) return withMessage({ ...updated, offer: undefined }, 'agent',
    'Para este expediente tengo agendas del lunes 14 y martes 15. ¿Qué franja le viene bien en esos días?')
  return withMessage({ ...updated, offer: refuses ? undefined : state.offer }, 'agent', state.offer && !refuses
    ? '¿Le viene bien la franja propuesta? También puede indicarme otro horario.'
    : '¿Qué día y franja le vienen bien? Por ejemplo, el lunes por la tarde o el martes de 10 a 12.')
}

export const nextWorkerStep = {
  confirmed: { phase: 'travelling', label: 'Marcar en camino' },
  travelling: { phase: 'working', label: 'Iniciar intervención' },
  working: { phase: 'finished', label: 'Finalizar trabajo' },
} as const

export function reduceDemo(state: Demo, action: Action): Demo {
  switch (action.type) {
    case 'reset': return initial
    case 'duration': return state.phase === 'incoming'
      ? { ...state, duration: Math.max(15, Math.min(120, state.duration + action.delta)) } : state
    case 'worker': return state.phase === 'incoming' ? { ...state, worker: action.worker } : state
    case 'call': return state.phase === 'incoming' ? { ...state, calls: state.calls + 1 } : state
    case 'reject': return state.phase === 'incoming' ? { ...state, phase: 'rejected' } : state
    case 'accept': return state.phase === 'incoming'
      ? withMessage({ ...state, phase: 'negotiating' }, 'agent',
        'Hola, Laura. Soy el asistente de DASEF. Su aseguradora nos ha trasladado el aviso por la filtración en su cocina. ¿Qué día y franja le vienen bien para la visita?')
      : state
    case 'reply': return state.phase === 'negotiating' && action.text.trim() ? reply(state, action.text.slice(0, 240)) : state
    case 'return': return state.phase === 'review'
      ? withMessage({ ...state, phase: 'negotiating', offer: undefined }, 'agent',
        'Oficina me pide revisar la propuesta. ¿Podría indicarme otra franja que le venga bien?')
      : state
    case 'modify': {
      if (state.phase !== 'review' || !state.offer || !free(action.slot)) return state
      const { slot } = action
      const updated = { ...state, offer: slot, duration: slot.duration, worker: slot.worker }
      if (slot.day === state.offer.day && slot.start === state.offer.start && slot.duration === state.offer.duration) return updated
      return withMessage({ ...updated, phase: 'negotiating' }, 'agent',
        `Necesitamos ajustar la visita al ${slotText(slot).toLowerCase()}. ¿Le viene bien este nuevo horario?`)
    }
    case 'approve': {
      if (state.phase !== 'review' || !state.offer || !free(state.offer)) return state
      const slot = state.offer
      const confirmed = withMessage({ ...state, phase: 'confirmed', appointment: slot }, 'agent',
        `Cita confirmada para el ${slotText(slot).toLowerCase()}. Le atenderá ${workerName(slot.worker)}. Gracias, Laura.`)
      return withMessage(confirmed, 'worker',
        `${workerName(slot.worker)}, tienes una intervención confirmada el ${slotText(slot).toLowerCase()} en ${claim.address}. Expediente ${claim.id}.`)
    }
    case 'advance':
      return state.phase in nextWorkerStep
        ? { ...state, phase: nextWorkerStep[state.phase as keyof typeof nextWorkerStep].phase } : state
  }
}
