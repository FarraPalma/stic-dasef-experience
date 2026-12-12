import type { Demo, Workspace } from './demo'
import {
  canWork, dayMinutes, days, durations, minutes, notices, priorities, shift, stops, workers,
  type Day, type NoticeType, type Point, type Slot, type Stop,
} from './scenarios'

export type Availability = { days: Day[]; from: number; until: number; exact?: number }
export type Move = { id: string; to: Slot }
export type Plan = { slot: Slot; travel: number; move?: Move }

export const startOf = (slot: Slot) => slot.day * dayMinutes + slot.start
const endOf = (slot: Slot) => startOf(slot) + slot.duration
const distance = (a: Point, b: Point) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])
const ceilQuarter = (value: number) => Math.ceil(value / 15) * 15
const overlaps = (a: Slot, b: Slot) => a.worker === b.worker && startOf(a) < endOf(b) && endOf(a) > startOf(b)
export const simTime = (state: Demo, now: number) => state.receiptMinute + Math.max(0, now - state.receivedAt) / minutes

export function calendar(workspace: Workspace, excluding?: NoticeType, reserveTravel = false): Stop[] {
  const cases = Object.values(workspace.cases)
  const moved = new Map(cases.flatMap(state => state.appointment && state.plan?.move ? [[state.plan.move.id, state.plan.move.to] as const] : []))
  return [
    ...stops.map(stop => ({ ...stop, ...moved.get(stop.id) })),
    ...cases.flatMap(state => {
      const slot = state.appointment
      if (!slot || state.type === excluding) return []
      const { id, area, location } = notices[state.type]
      const interval = reserveTravel && state.plan ? plannedVisit(slot, state.plan.travel) : slot
      return [{ ...interval, id, area, location }]
    }),
  ]
}

function valid(slot: Slot) {
  return Boolean(days[slot.day] && durations.includes(slot.duration) && slot.start % 15 === 0 && slot.start >= 0 && slot.start < dayMinutes)
}

export function free(slot: Slot, workspace: Workspace, type: NoticeType) {
  return valid(slot) && canWork(slot.worker, notices[type].skill) && slot.start >= shift.from &&
    slot.start + slot.duration <= shift.until && !calendar(workspace, type, true).some(stop => overlaps(stop, slot)) &&
    (type !== 'diy' || routeLeg(slot, workspace).available)
}

export function routeLeg(slot: Slot, workspace: Workspace) {
  const worker = workers.find(person => person.id === slot.worker)!
  const visits = calendar(workspace, 'diy').filter(item => item.worker === slot.worker && item.day === slot.day).sort((a, b) => a.start - b.start)
  const before = [...visits].reverse().find(item => endOf(item) <= startOf(slot))
  const after = visits.find(item => startOf(item) >= endOf(slot))
  const from = before?.location ?? worker.base
  const to = after?.location ?? worker.base
  const location = notices.diy.location
  const fromKm = distance(from, location)
  const toKm = distance(location, to)
  return {
    from: before?.area ?? 'Base',
    to: after?.area ?? 'Base',
    fromKm,
    toKm,
    extra: fromKm + toKm - distance(from, to),
    available: (!before || startOf(slot) - endOf(before) >= fromKm * 3) &&
      (!after || startOf(after) - endOf(slot) >= toKm * 3),
  }
}

export function findSlots(availability: Availability, state: Demo, workspace: Workspace) {
  const candidates = workers.filter(worker => state.worker === 'auto' || worker.id === state.worker)
  const occupied = calendar(workspace, state.type, true)
  let conventional: Slot | undefined
  let optimized: Slot | undefined
  let minExtra = Infinity
  for (const day of availability.days) {
    const first = availability.exact ?? ceilQuarter(availability.from)
    const until = availability.exact === undefined ? availability.until : Math.min(availability.until, first + state.duration)
    for (let start = first; start >= availability.from && start + state.duration <= until; start += 15) {
      for (const worker of candidates) {
        const slot = { day, start, duration: state.duration, worker: worker.id }
        if (!valid(slot) || !canWork(worker.id, notices[state.type].skill) || occupied.some(stop => overlaps(stop, slot))) continue
        if (state.type !== 'diy') return { conventional: slot, optimized: slot }
        const { extra, available } = routeLeg(slot, workspace)
        if (!available) continue
        conventional ??= slot
        if (extra < minExtra) {
          minExtra = extra
          optimized = slot
        }
      }
    }
  }
  return { conventional, optimized }
}

const plannedVisit = (slot: Slot, travel: number): Slot => ({ ...slot, start: slot.start - travel, duration: slot.duration + travel })

function travelTo(slot: Slot, type: NoticeType, agenda: Stop[]) {
  const worker = workers.find(person => person.id === slot.worker)!
  const prior = agenda.filter(stop => stop.worker === slot.worker && stop.day === slot.day && endOf(stop) <= startOf(slot))
    .sort((a, b) => endOf(b) - endOf(a))[0]
  return 5 + distance(prior?.location ?? worker.base, notices[type].location) * 3
}

export function findPlan(state: Demo, workspace: Workspace, now: number, reorganize = false): Plan | undefined {
  if (state.type !== 'urgent' && state.type !== 'guard') return
  const isGuard = state.type === 'guard'
  const candidates = workers.filter(worker => canWork(worker.id, notices[state.type].skill) &&
    (isGuard ? worker.id === state.guardWorker : state.worker === 'auto' || worker.id === state.worker))
  const occupied = calendar(workspace, state.type, true)
  const current = simTime(state, now)
  const limit = state.receiptMinute + priorities[state.type]
  for (let arrival = ceilQuarter(current + 10); arrival <= limit; arrival += 15) {
    const plans: Plan[] = []
    const day = Math.floor(arrival / dayMinutes) as Day
    const start = arrival % dayMinutes
    for (const worker of candidates) {
      const slot = { day, start, duration: state.duration, worker: worker.id }
      if (!valid(slot) || (!isGuard && (start < shift.from || start + slot.duration > shift.until))) continue
      const options = reorganize ? occupied.filter(stop => stop.movable && stop.worker === worker.id && stop.day === day && startOf(stop) > current) : []
      for (const moved of [undefined, ...options]) {
        const agenda = moved ? occupied.filter(stop => stop.id !== moved.id) : occupied
        const travel = travelTo(slot, state.type, agenda)
        const visit = plannedVisit(slot, travel)
        if (arrival - travel < current + 5 || agenda.some(stop => overlaps(stop, visit))) continue
        if (!moved) {
          plans.push({ slot, travel })
          break
        }
        if (!overlaps(moved, visit)) continue
        for (let next = ceilQuarter(start + slot.duration + 15); next + moved.duration <= shift.until; next += 15) {
          const to = { ...moved, start: next }
          if (!agenda.some(stop => overlaps(stop, to))) {
            plans.push({ slot, travel, move: { id: moved.id, to } })
            break
          }
        }
      }
    }
    if (plans.length) {
      const specialization = (plan: Plan) => Number(workers.find(worker => worker.id === plan.slot.worker)?.role !== notices[state.type].skill)
      return plans.sort((a, b) => Number(Boolean(a.move)) - Number(Boolean(b.move)) || a.travel - b.travel || specialization(a) - specialization(b))[0]
    }
  }
}

export function planValid(state: Demo, workspace: Workspace, now: number) {
  const plan = state.plan
  if (!plan || (state.type !== 'urgent' && state.type !== 'guard')) return false
  if (startOf(plan.slot) - plan.travel < simTime(state, now) || startOf(plan.slot) > state.receiptMinute + priorities[state.type]) return false
  const occupied = calendar(workspace, state.type, true)
  const move = plan.move
  const original = occupied.find(item => item.id === move?.id)
  if (move && (!original?.movable || startOf(original) <= simTime(state, now))) return false
  const agenda = occupied.filter(stop => stop.id !== move?.id)
  return !agenda.some(stop => overlaps(stop, plannedVisit(plan.slot, plan.travel)) || (move && overlaps(stop, move.to)))
}
