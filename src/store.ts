import { useSyncExternalStore } from 'react'
import { deadline, guardTickDue, initialWorkspace, reduceDemo, type Action, type Demo, type Workspace, type WorkspaceAction } from './demo'
import { defaultGuard, type NoticeType } from './scenarios'

const key = 'stic-dasef-demo-v3'
const listeners = new Set<() => void>()
const clockListeners = new Set<() => void>()
let raw: string | null = null
let now = Date.now()
const example = initialWorkspace(now)
let state = example
let started = false

function read() {
  try {
    const saved = localStorage.getItem(key)
    if (saved && saved !== raw) {
      const loaded = JSON.parse(saved) as Workspace
      if (loaded.cases?.normal && loaded.cases.guard && loaded.guard) {
        raw = saved
        started = true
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
      const updated = old.appointment ? { ...old, guardWorker: old.appointment.worker, responseBy: undefined } : old
      state = { ...previous, guard, cases: { ...previous.cases, guard: updated } }
      return true
    }
    const legacy = JSON.parse(localStorage.getItem('stic-dasef-demo-v1') ?? 'null') as Partial<Demo> | null
    if (!legacy?.phase || !legacy.messages || legacy.phase === 'incoming' && !legacy.calls && legacy.worker === 'auto' && legacy.duration === 45) return
    const fresh = initialWorkspace(now)
    const normal = {
      ...fresh.cases.normal, ...legacy, type: 'normal' as const,
      receivedAt: legacy.receivedAt as Demo['receivedAt'],
      messages: legacy.messages.map(message => message.from === 'worker' ? { ...message, to: legacy.appointment?.worker } : message),
      history: [{ at: now, text: 'Se conservó el estado del siniestro normal de la versión anterior.' }],
    }
    state = { ...fresh, cases: { ...fresh.cases, normal } }
    return true
  } catch {
    // La primera versión no tiene datos recuperables.
  }
}

state = read()

function exclusive(update: () => void) {
  if (navigator.locks) return navigator.locks.request(key, update).catch(update)
  update()
  return Promise.resolve()
}

function hasLegacyWorkspace() {
  try {
    return localStorage.getItem('stic-dasef-demo-v2') !== null || localStorage.getItem('stic-dasef-demo-v1') !== null
  } catch { return false }
}

function ensureWorkspace(create: boolean) {
  const current = read()
  if (started) { publish(current); return }
  now = Date.now()
  if (hasLegacyWorkspace() && migrate() || create) {
    if (state === example) publish(initialWorkspace(now))
    save(state)
    started = true
    listeners.forEach(listener => listener())
    clockListeners.forEach(listener => listener())
  }
}

export function startWorkspace() {
  return exclusive(() => { ensureWorkspace(true); updateClock() })
}

function publish(next: Workspace) {
  if (next === state) return
  state = next
  listeners.forEach(listener => listener())
}

window.addEventListener('storage', event => {
  if (event.key === key || event.key === null) { publish(read()); updateClock() }
})

export function dispatch(action: WorkspaceAction) {
  const update = () => {
    ensureWorkspace(true)
    const current = read()
    const next = reduceDemo(current, action, Date.now())
    if (next !== current) save(next)
    publish(next)
  }
  void exclusive(update)
}

export const caseAction = (notice: NoticeType, action: Action) => dispatch({ type: 'case', notice, action })

function updateClock() {
  if (!started) return
  now = Date.now()
  clockListeners.forEach(listener => listener())
  const guard = state.cases.guard
  if (guardTickDue(guard, state, now) || (guard.summaryDueAt !== undefined && !guard.summarySentAt && now >= guard.summaryDueAt) ||
    Object.values(state.cases).some(item => !item.deadlineLogged && item.arrivedAt === undefined && item.closedAt === undefined &&
      now >= (deadline(item) ?? Infinity))) dispatch({ type: 'tick' })
}

window.setInterval(updateClock, 1000)
window.addEventListener('focus', updateClock)
if (hasLegacyWorkspace() && !started) void exclusive(() => { ensureWorkspace(false); updateClock() })
else updateClock()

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

export function isExampleWorkspace(workspace: Workspace) { return workspace === example }
