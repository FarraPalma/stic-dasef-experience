export const noticeTypes = {
  normal: 'Siniestro normal',
  urgent: 'Siniestro urgente',
  guard: 'Siniestro de guardia',
  diy: 'Bricolaje',
  direct: 'Cliente propio DASEF',
} as const

export type NoticeType = keyof typeof noticeTypes
export type Point = readonly [number, number]
export type Skill = 'Fontanería' | 'Mantenimiento'

type Notice = {
  id: string; origin: string; customer: string; address: string; area: string; phone: string;
  title: string; description: string; location: Point; skill: Skill; duration: number;
}

export const notices: Record<NoticeType, Notice> = {
  normal: {
    id: 'SIN-2026-0482', origin: 'Seguros Horizonte', customer: 'Laura Martín',
    address: 'C/ Río Júcar, 24 · 2.º B', area: 'Valencia', phone: '600 000 482',
    title: 'Filtración de agua en cocina',
    description: 'El cliente detecta humedad bajo el fregadero. La aseguradora solicita localizar el origen de la filtración y realizar una primera intervención.',
    location: [2, 4], skill: 'Fontanería', duration: 45,
  },
  urgent: {
    id: 'SIN-2026-0483', origin: 'Mutua Levante', customer: 'Pablo Torres',
    address: 'C/ del Doctor Lluch, 58', area: 'Cabanyal · Valencia', phone: '600 000 483',
    title: 'Fuga activa en vivienda',
    description: 'La aseguradora solicita atención urgente por una fuga activa en el cuarto de baño. El cliente está en la vivienda.',
    location: [7, 4], skill: 'Fontanería', duration: 60,
  },
  guard: {
    id: 'SIN-2026-0484', origin: 'Seguros Horizonte · Central nocturna', customer: 'Nuria Vidal',
    address: 'C/ de Jesús, 102', area: 'Patraix · Valencia', phone: '600 000 484',
    title: 'Rotura de tubería durante la guardia',
    description: 'La central nocturna ha recibido una alerta por una rotura con salida de agua en el pasillo de la vivienda.',
    location: [2, 2], skill: 'Fontanería', duration: 60,
  },
  diy: {
    id: 'BRI-2026-0485', origin: 'Seguros Horizonte · Servicio de bricolaje', customer: 'Inés Gil',
    address: 'C/ del Progrés, 39', area: 'Cabanyal · Valencia', phone: '600 000 485',
    title: 'Montaje de estantería y soporte',
    description: 'Montaje programado de una estantería y un soporte en el salón.',
    location: [7, 5], skill: 'Mantenimiento', duration: 45,
  },
  direct: {
    id: 'DAS-2026-0486', origin: 'Solicitud directa a DASEF', customer: 'Javier Beltrán',
    address: 'C/ de Cádiz, 31', area: 'Russafa · Valencia', phone: '600 000 486',
    title: 'Revisión de grifería',
    description: 'Cliente directo que solicita una cita para revisar el grifo del baño y sustituir el aireador.',
    location: [3, 3], skill: 'Fontanería', duration: 30,
  },
}

export const directHistory = [
  '18 nov 2026 · Revisión de cisterna · Finalizada',
  '21 sep 2026 · Sustitución de juntas · Finalizada',
]

export const days = [
  { name: 'lunes', date: 14, label: 'Lunes 14 de diciembre', short: 'Lun 14' },
  { name: 'martes', date: 15, label: 'Martes 15 de diciembre', short: 'Mar 15' },
  { name: 'miércoles', date: 16, label: 'Miércoles 16 de diciembre', short: 'Mié 16' },
] as const

export const simulatedWeek = `Semana simulada · ${days[0].date}–${days[2].date} dic 2026`

export type Day = 0 | 1 | 2
export const appointmentDays = days.slice(0, 2)
export const time = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
export const durations = [15, 30, 45, 60, 75, 90, 105, 120]
export const shift = { from: 540, until: 1080 }
export const dayMinutes = 1440
export const urgentReceipt = 12 * 60 + 5

export const workers = [
  { id: 'marcos', name: 'Marcos Vidal', initials: 'MV', role: 'Fontanería', skills: ['Fontanería', 'Mantenimiento'], base: [3, 3] },
  { id: 'elena', name: 'Elena Ruiz', initials: 'ER', role: 'Mantenimiento', skills: ['Mantenimiento', 'Fontanería'], base: [6, 4] },
] as const

export type WorkerId = typeof workers[number]['id']
export const workerName = (id: WorkerId) => workers.find(worker => worker.id === id)!.name
export const canWork = (id: WorkerId, skill: Skill) => workers.some(worker => worker.id === id && worker.skills.some(item => item === skill))

export type Slot = { day: Day; start: number; duration: number; worker: WorkerId }
export type Stop = Slot & { id: string; area: string; location: Point; movable?: true }
export const slotText = (slot: Slot) => `${days[slot.day].label}, ${time(slot.start)}–${slot.start + slot.duration >= dayMinutes ? time((slot.start + slot.duration) % dayMinutes) + ' (+1 día)' : time(slot.start + slot.duration)}`

export const stops: Stop[] = [
  { id: 'VIS-101', worker: 'marcos', day: 0, start: 540, duration: 90, area: 'Patraix', location: [2, 2] },
  { id: 'VIS-102', worker: 'marcos', day: 0, start: 690, duration: 120, area: 'Russafa', location: [3, 3], movable: true },
  { id: 'VIS-103', worker: 'marcos', day: 1, start: 540, duration: 60, area: 'Benimaclet', location: [4, 6] },
  { id: 'VIS-201', worker: 'elena', day: 0, start: 540, duration: 120, area: 'Camins al Grau', location: [5, 4] },
  { id: 'VIS-202', worker: 'elena', day: 0, start: 780, duration: 90, area: 'Cabanyal', location: [7, 4], movable: true },
  { id: 'VIS-203', worker: 'elena', day: 0, start: 900, duration: 90, area: 'Cabanyal', location: [7, 6] },
  { id: 'VIS-204', worker: 'elena', day: 1, start: 600, duration: 120, area: 'Algirós', location: [5, 5] },
]

export type GuardSettings = {
  start: number; end: number; responseMinutes: number; primary: WorkerId; nextPrimary: WorkerId;
  receiptDay: Day; backup: boolean; riskMinutes: number; summaryAt: number;
}
export const defaultGuard: GuardSettings = {
  start: 22 * 60, end: 6 * 60, responseMinutes: 10, primary: 'marcos', nextPrimary: 'elena',
  receiptDay: 0, backup: true, riskMinutes: 30, summaryAt: 8 * 60,
}
export const guardCalendar = (settings: GuardSettings) => appointmentDays.map((date, index) => {
  const primary = index === 0 ? settings.primary : settings.nextPrimary
  return { date, start: settings.start, end: settings.end, primary, backup: workers.find(worker => worker.id !== primary)!.id }
})
export const guardRoster = (settings: GuardSettings) => {
  const turn = guardCalendar(settings)[settings.receiptDay]
  return settings.backup ? [turn.primary, turn.backup] : [turn.primary]
}
export const guardReceipt = (settings: GuardSettings) => settings.receiptDay * dayMinutes + settings.start +
  Math.min(20, Math.floor(((settings.end - settings.start + dayMinutes) % dayMinutes) / 2))
export const minutes = 60_000
export const priorities = { urgent: 240, guard: 180 } as const
export const isPriority = (type: NoticeType): type is keyof typeof priorities => type === 'urgent' || type === 'guard'
