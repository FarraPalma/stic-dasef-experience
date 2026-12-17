import type { Demo, Workspace } from './demo'
import { calendar, findPlan, findSlots } from './planning'
import { canWork, dayMinutes, minutes, notices, shift, workers, type NoticeType, type Point, type WorkerId } from './scenarios'

export const distance = (a: Point, b: Point) => Math.round((Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])) * 10) / 10
export const eta = (km: number) => km ? Math.ceil(5 + km * 3) : 0
export const workerPermissions: Record<WorkerId, readonly NoticeType[]> = {
  marcos: ['normal', 'urgent', 'direct'],
  elena: ['normal', 'urgent', 'diy', 'direct'],
}

export function workerPosition(workspace: Workspace, worker: WorkerId, now: number): Point {
  const base = workers.find(person => person.id === worker)!.base
  const last = Object.values(workspace.cases)
    .filter(state => state.appointment?.worker === worker && state.departedAt !== undefined)
    .sort((a, b) => b.departedAt! - a.departedAt!)[0]
  if (!last) return base
  const goal = notices[last.type].location
  if (last.arrivedAt !== undefined) return goal
  const from = last.departurePoint ?? base
  const progress = Math.min(.95, Math.max(0, now - last.departedAt!) / 35_000)
  const horizontal = Math.abs(goal[0] - from[0])
  const travelled = (horizontal + Math.abs(goal[1] - from[1])) * progress
  return travelled <= horizontal
    ? [from[0] + Math.sign(goal[0] - from[0]) * travelled, from[1]]
    : [goal[0], from[1] + Math.sign(goal[1] - from[1]) * (travelled - horizontal)]
}

export function approach(workspace: Workspace, state: Demo, worker: WorkerId, now: number) {
  const from = workerPosition(workspace, worker, now)
  const km = distance(from, notices[state.type].location)
  return { from, km, eta: eta(km) }
}

export function availability(workspace: Workspace, state: Demo, worker: WorkerId, now: number) {
  if (!canWork(worker, notices[state.type].skill)) return false
  if (Object.values(workspace.cases).some(item => item.type !== state.type && item.appointment?.worker === worker &&
    ['travelling', 'arrived', 'working'].includes(item.phase) && (item.type === 'guard') === (state.type === 'guard'))) return false
  if (state.type === 'guard') return state.guardWorker === worker && Boolean(findPlan(state, workspace, now))
  if (!workerPermissions[worker].includes(state.type) || state.reservedBy && state.reservedBy !== worker ||
    state.appointment && state.appointment.worker !== worker) return false
  const candidate = { ...state, worker }
  if (state.type === 'urgent') return Boolean(findPlan(candidate, workspace, now))
  return Boolean(findSlots({ days: [0, 1], ...shift }, candidate, workspace).optimized)
}

export function canClaim(workspace: Workspace, state: Demo, worker: WorkerId, now: number) {
  return ['normal', 'urgent'].includes(state.type) && state.phase === 'incoming' && !state.reservedBy && !state.appointment &&
    availability(workspace, state, worker, now)
}

export function canSeeJob(state: Demo, worker: WorkerId) {
  return state.appointment?.worker === worker || !state.appointment && state.reservedBy === worker ||
    state.type === 'guard' && state.phase === 'awaitGuard' && state.guardWorker === worker
}

export function workerStatus(workspace: Workspace, worker: WorkerId, now: number) {
  const active = Object.values(workspace.cases).find(state => state.appointment?.worker === worker &&
    ['travelling', 'arrived', 'working'].includes(state.phase))
  if (active) return active.phase
  const reference = workspace.cases.urgent
  const current = reference.receiptMinute + (now - reference.receivedAt) / minutes
  return calendar(workspace).some(slot => slot.worker === worker && current >= slot.day * dayMinutes + slot.start &&
    current < slot.day * dayMinutes + slot.start + slot.duration) ? 'busy' : 'available'
}

export type Photo = { name: string; data: string }
export type WorkReport = { notes: string; result: string; materials: string; observations: string; photos: Photo[]; signature?: string; justification?: string }
export const results = ['Resuelto', 'Resuelto parcialmente', 'Requiere seguimiento'] as const
const imageData = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/
export function validReport(report: WorkReport) {
  return report.notes.trim().length > 0 && report.notes.length <= 1600 && report.materials.trim().length > 0 && report.materials.length <= 600 && report.observations.length <= 800 &&
    results.some(result => result === report.result) && report.photos.length > 0 && report.photos.length <= 3 &&
    report.photos.every(photo => photo.name.length > 0 && photo.name.length <= 120 && photo.data.length <= 80_000 && imageData.test(photo.data)) &&
    (report.signature ? report.signature.length <= 110_000 && imageData.test(report.signature)
      : Boolean(report.justification?.trim() && report.justification.length <= 500))
}

export function activeAssignee(state: Demo) {
  if (state.closedAt !== undefined || state.phase === 'finished' || state.phase === 'rejected') return undefined
  return state.appointment?.worker ?? state.reservedBy ?? state.guardWorker
}
