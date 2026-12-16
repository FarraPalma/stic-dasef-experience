import { useState } from 'react'
import { ArrowRight, CalendarDays, ClipboardList, LayoutDashboard, MessageCircle, Smartphone, Truck } from 'lucide-react'
import { LiveMap } from './live'
import { ClaimDetails, Conversation, Deadline, OfficeActions, Progress, RouteComparison, WorkerJob } from './views'
import { Report } from './reports'
import { Timings, dateTime } from './timing'
import { canClaim, canSeeJob } from './field'
import { labels, remainingText, type Demo } from './demo'
import { notices, workerName, workers, type WorkerId } from './scenarios'
import { caseAction, useClock, useDemo } from './store'
import './map-experience.css'

const roles = [
  { id: 'office', label: 'Oficina', Icon: LayoutDashboard },
  { id: 'chat', label: 'WhatsApp', Icon: MessageCircle },
  { id: 'field', label: 'Trabajador', Icon: Smartphone },
  { id: 'report', label: 'Parte', Icon: ClipboardList },
] as const
type Role = typeof roles[number]['id']

function recommendedView(state: Demo): Role {
  switch (state.phase) {
    case 'negotiating': return 'chat'
    case 'awaitGuard':
    case 'confirmed':
    case 'travelling':
    case 'arrived':
    case 'working':
    case 'pendingClose': return 'field'
    case 'finished': return 'report'
    default: return 'office'
  }
}

function Milestones({ state, now }: { state: Demo; now: number }) {
  const events = [
    ['Recibido', state.receivedAt],
    ['Aceptado', state.acceptedAt],
    ['Asignado', state.assignedAt],
    ['En camino', state.departedAt],
    ['Llegada', state.arrivedAt],
    ['Trabajo iniciado', state.workStartedAt],
    ['Trabajo finalizado', state.workEndedAt],
    ['Parte cerrado', state.closedAt],
  ] as const
  return <section className="journey-milestones" aria-label="Hitos del aviso">
    <div><strong>Desde la recepción</strong><time>{remainingText((state.closedAt ?? now) - state.receivedAt)}</time></div>
    <ol>{events.map(([label, at]) => <li key={label} data-recorded={at !== undefined}>
      <strong>{label}</strong><span>{at === undefined ? 'Pendiente' : remainingText(at - state.receivedAt)}</span>
      {at !== undefined && <time className="sr-only" dateTime={new Date(at).toISOString()}>{dateTime(at)}</time>}
    </li>)}</ol>
  </section>
}

function CaseExperience({ state }: { state: Demo }) {
  const workspace = useDemo()
  const now = useClock()
  const [manualRole, setManualRole] = useState<Role>()
  const role = manualRole ?? recommendedView(state)
  const [selectedWorker, setSelectedWorker] = useState<WorkerId>(workers[0].id)
  const owner = state.appointment?.worker ?? state.reservedBy ?? (state.phase === 'awaitGuard' ? state.guardWorker : undefined)
  const worker = owner ?? selectedWorker
  const canTake = canClaim(workspace, state, worker, now)
  const notice = notices[state.type]
  const next = roles.find(item => item.id === recommendedView(state))!

  return <>
    <div className="journey-roles" role="group" aria-label="Vista del aviso">{roles.map(({ id, label, Icon }) =>
      <button key={id} type="button" aria-pressed={id === role} onClick={() => setManualRole(id)}><Icon size={16} aria-hidden="true" />{label}</button>)}</div>
    {manualRole && role !== next.id && <button className="text-link journey-next" onClick={() => setManualRole(undefined)}>Continuar en {next.label} <ArrowRight size={16} /></button>}
    <div className={'journey-device journey-device-' + role}>
      {role === 'office' && <>
        <Deadline state={state} workspace={workspace} now={now} />
        <OfficeActions key={state.phase} state={state} workspace={workspace} now={now} openRole={setManualRole} />
        <p role="status" className="action-feedback">{state.history.at(-1)?.text}</p>
        <details className="secondary-details"><summary>Expediente e historial</summary><p>{notice.description}</p><ClaimDetails type={state.type} /><Progress state={state} />{state.type === 'diy' && <RouteComparison state={state} workspace={workspace} />}</details>
      </>}
      {role === 'chat' && <Conversation state={state} />}
      {role === 'field' && <>
        {owner ? <p className="journey-worker">{workerName(owner)}</p> : <label>Técnico<select value={selectedWorker} onChange={event => setSelectedWorker(event.target.value as WorkerId)}>
          {workers.map(person => <option key={person.id} value={person.id}>{person.name}</option>)}
        </select></label>}
        {canSeeJob(state, worker) ? <WorkerJob state={state} worker={worker} workspace={workspace} now={now} openChat={() => setManualRole('chat')} /> : canTake ?
          <button className="btn btn-primary" onClick={() => caseAction(state.type, {type: 'claim', actor: worker})}>Coger aviso {notice.id}</button> :
          <p>Este aviso todavía no está disponible para {workerName(worker)}.</p>}
      </>}
      {role === 'report' && <>
        {state.report ? <Report state={state} /> : <p>El parte se publica al cerrar la intervención desde la vista del trabajador.</p>}
        <Timings state={state} />
        {state.type === 'guard' && state.report && <p>{state.summarySentAt ? 'Resumen de WhatsApp enviado · ' + dateTime(state.summarySentAt) : 'Resumen de WhatsApp programado · ' + dateTime(state.summaryDueAt)}</p>}
      </>}
    </div>
    <p className="sr-only" role="status">{notice.id} · {labels[state.phase]}</p>
  </>
}

export function MapExperience() {
  return <main className="shell workspace map-experience">
    <div className="view-title"><div><h1>De la alerta al informe</h1><p>Elige un aviso y sigue en el mapa cómo se asigna, se atiende y se cierra.</p></div></div>
    <LiveMap renderCase={state => <CaseExperience key={state.type} state={state} />}
      renderMilestones={(state, now) => <Milestones state={state} now={now} />} />
    <nav className="journey-operations" aria-label="Gestión operativa">
      <a href="/demo/oficina"><LayoutDashboard size={18} /> Pendientes</a>
      <a href="/demo/oficina?seccion=agenda"><CalendarDays size={18} /> Agenda</a>
      <a href="/demo/oficina?seccion=flota"><Truck size={18} /> Flota</a>
      <a href="/demo/direccion?seccion=historico"><ClipboardList size={18} /> Histórico y estadísticas</a>
      <a href="/demo/oficina?seccion=ajustes">Guardias y ajustes</a>
    </nav>
  </main>
}
