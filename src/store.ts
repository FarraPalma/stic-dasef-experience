import { useSyncExternalStore } from 'react'
import { deadline, guardTickDue, initialWorkspace, reduceDemo, type Action, type Demo, type Workspace, type WorkspaceAction } from './demo'
import { defaultGuard, type NoticeType } from './scenarios'

const key = 'stic-dasef-demo-v3'
const listeners = new Set<() => void>()
const clockListeners = new Set<() => void>()
let raw: string | null = null
let now = Date.now()
let state = initialWorkspace(now)

function read() {
  try {
    const saved = localStorage.getItem(key)
    if (saved && saved !== raw) {
      const loaded = JSON.parse(saved) as Workspace
      if (loaded.cases?.normal && loaded.cases.guard && loaded.guard) {
        raw = saved
        return loaded
      }
    }
  } catch {
    // Conserva el estado en memoria si no se puede leer el almacenamiento.
  }
  return state
}

function save(next: Workspace) {
  try {
    const serialized = JSON.stringify(next)
    localStorage.setItem(key, serialized)
    raw = serialized
  } catch {
    window.dispatchEvent(new CustomEvent('dasef-storage-error'))
  }
}

function migrate() {
  try {
    const previous = JSON.parse(localStorage.getItem('stic-dasef-demo-v2') ?? 'null') as Workspace | null
    if (previous?.cases?.guard && previous.guard) {
      const guard = { ...defaultGuard, ...previous.guard }
      const old = previous.cases.guard
      const fresh = initialWorkspace(now, guard).cases.guard
      const updated = old.appointment || old.phase === 'rejected'
        ? { ...old, guardWorker: old.appointment?.worker, responseBy: undefined }
        : fresh
      state = { ...previous, guard, cases: { ...previous.cases, guard: updated } }
      return
    }
    const legacy = JSON.parse(localStorage.getItem('stic-dasef-demo-v1') ?? 'null') as Partial<Demo> | null
    if (!legacy?.phase || !legacy.messages || legacy.phase === 'incoming' && !legacy.calls && legacy.worker === 'auto' && legacy.duration === 45) return
    const normal = {
      ...state.cases.normal, ...legacy, type: 'normal' as const,
      messages: legacy.messages.map(message => message.from === 'worker' ? { ...message, to: legacy.appointment?.worker } : message),
      history: [{ at: now, text: 'Se conservó el estado del siniestro normal de la versión anterior.' }],
    }
    state = { ...state, cases: { ...state.cases, normal } }
  } catch {
    // La primera versión no tiene datos recuperables.
  }
}

state = read()
if (raw === null) {
  migrate()
  save(state)
}

function publish(next: Workspace) {
  if (next === state) return
  state = next
  listeners.forEach(listener => listener())
}

window.addEventListener('storage', event => {
  if (event.key === key || event.key === null) publish(read())
})

export function dispatch(action: WorkspaceAction) {
  const update = () => {
    const current = read()
    const next = reduceDemo(current, action, Date.now())
    if (next !== current) save(next)
    publish(next)
  }
  if (navigator.locks) void navigator.locks.request(key, update).catch(update)
  else update()
}

export const caseAction = (notice: NoticeType, action: Action) => dispatch({ type: 'case', notice, action })

function updateClock() {
  now = Date.now()
  clockListeners.forEach(listener => listener())
  const guard = state.cases.guard
  if (guardTickDue(guard, state, now) || (guard.summaryDueAt !== undefined && !guard.summarySentAt && now >= guard.summaryDueAt) ||
    Object.values(state.cases).some(item => !item.deadlineLogged && item.arrivedAt === undefined && item.closedAt === undefined &&
      now >= (deadline(item) ?? Infinity))) dispatch({ type: 'tick' })
}

window.setInterval(updateClock, 1000)
window.addEventListener('focus', updateClock)
updateClock()

export function useDemo() {
  return useSyncExternalStore(listener => {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
  }, () => state)
}

export function useClock() {
  return useSyncExternalStore(listener => {
    clockListeners.add(listener)
    return () => { clockListeners.delete(listener) }
  }, () => now)
}
