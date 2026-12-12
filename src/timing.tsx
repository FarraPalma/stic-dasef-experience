import { deadline, remainingText, type Demo } from './demo'
import { useClock } from './store'

export const dateTime = (at?: number) => at === undefined ? '—' : new Intl.DateTimeFormat('es-ES', { dateStyle: 'short', timeStyle: 'medium' }).format(at)
export function serviceOutcome(state: Demo) {
  const limit = deadline(state)
  if (limit === undefined) return 'Cita programada'
  if (state.arrivedAt === undefined) return 'Llegada pendiente'
  return state.arrivedAt <= limit ? 'Plazo cumplido' : 'Fuera de plazo'
}
export function Timings({ state, expanded = false }: { state: Demo; expanded?: boolean }) {
  const now = useClock()
  const dates = [
    ['Recepción', state.receivedAt], ['Aceptación', state.acceptedAt], ['Asignación', state.assignedAt],
    ['Desplazamiento', state.departedAt], ['Llegada', state.arrivedAt],
    ['Inicio del trabajo', state.workStartedAt], ['Fin del trabajo', state.workEndedAt], ['Cierre del parte', state.closedAt],
  ] as const
  const history = <dl className="claim-details">{dates.map(([label, at]) => <div key={label}><dt>{label}</dt><dd>{dateTime(at)}</dd></div>)}</dl>
  return <section className="notice-history timing-summary"><h3>Tiempos de la intervención</h3>
    <div className="time-counters">
      <span>Desplazamiento <strong>{state.departedAt === undefined ? '—' : remainingText((state.arrivedAt ?? now) - state.departedAt)}</strong></span>
      <span>Trabajo real <strong>{state.workStartedAt === undefined ? '—' : remainingText((state.workEndedAt ?? now) - state.workStartedAt)}</strong></span>
      <span>{serviceOutcome(state)}</span>
    </div>
    {expanded ? history : <details className="timing-history"><summary>Ver registro de tiempos</summary>{history}</details>}
  </section>
}
