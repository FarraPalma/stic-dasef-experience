import { useSyncExternalStore } from 'react'
import { initial, reduceDemo, type Action, type Demo } from './demo'

const key = 'stic-dasef-demo-v1'
const listeners = new Set<() => void>()

function read(fallback: Demo): Demo {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) as Demo : initial
  } catch {
    return fallback
  }
}

let state = read(initial)
function publish(next: Demo) {
  state = next
  listeners.forEach(listener => listener())
}

window.addEventListener('storage', event => {
  if (event.key === key || event.key === null) publish(read(state))
})

export function dispatch(action: Action) {
  const current = read(state)
  const next = reduceDemo(current, action)
  if (next === current && current === state) return
  try {
    localStorage.setItem(key, JSON.stringify(next))
  } catch {
    // La experiencia sigue disponible en la pestaña actual.
  }
  publish(next)
}

export function useDemo() {
  return useSyncExternalStore(listener => {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
  }, () => state)
}
