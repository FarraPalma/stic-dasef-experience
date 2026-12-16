import { Coordination } from './coordination'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, CalendarDays, ClipboardList, LayoutDashboard, MessageCircle, Smartphone, Truck } from 'lucide-react'
import type { CityFrame } from './cinematic-city'
import { DirectionHistory, GuardSummary, LiveMap } from './live'
import { Agenda, GuardConfig, ClaimDetails, Conversation, Deadline, OfficeActions, Progress, RouteComparison, WorkerJob } from './views'
import { Report } from './reports'
import { Timings, dateTime } from './timing'
import { canClaim, canSeeJob } from './field'
import { labels, remainingText, type Demo } from './demo'
import { directHistory, notices, workerName, workers, type WorkerId } from './scenarios'
import { caseAction, dispatch, useClock, useDemo } from './store'
import { FleetPanel } from './fleet'
import { TaskDashboard } from './tasks'
import './map-experience.css'

const roles = [
  { id: 'office', label: 'Oficina', Icon: LayoutDashboard },
  { id: 'chat', label: 'WhatsApp', Icon: MessageCircle },
  { id: 'field', label: 'Trabajador', Icon: Smartphone },
  { id: 'report', label: 'Parte', Icon: ClipboardList },
] as const
const operations = [
  { id: 'tasks', label: 'Pendientes', Icon: LayoutDashboard },
  { id: 'agenda', label: 'Agenda', Icon: CalendarDays },
  { id: 'fleet', label: 'Flota', Icon: Truck },
  { id: 'history', label: 'Histórico y estadísticas', Icon: ClipboardList },
  { id: 'guard', label: 'Guardias y ajustes', Icon: CalendarDays },
] as const
type Operation = typeof operations[number]['id']

type Role = typeof roles[number]['id']
const shots: { title: string; detail: string; shot: CityFrame['shot']; role: Role }[] = [
  { title: 'El equipo en el mapa', detail: 'Localiza a cada técnico y consulta su disponibilidad y recorridos de agenda.', shot: 'wide', role: 'office' },
  { title: 'Entra un aviso', detail: 'Consulta el expediente, su prioridad y la duración prevista de la intervención.', shot: 'alert', role: 'office' },
  { title: 'Se decide quién lo atiende', detail: 'Compara la disponibilidad y el trayecto. Según el aviso, asigna desde oficina o acepta desde la app.', shot: 'assignment', role: 'office' },
  { title: 'La coordinación pasa por WhatsApp', detail: 'Consulta los mensajes y, en una cita programada, responde como cliente para acordar la franja.', shot: 'assignment', role: 'chat' },
  { title: 'El técnico se pone en camino', detail: 'Registra la salida y la llegada desde el móvil. La furgoneta avanza por la ruta en el mapa.', shot: 'route', role: 'field' },
  { title: 'Se realiza la intervención', detail: 'Registra el inicio y fin del trabajo. Adjunta fotografías, material y firma en el parte.', shot: 'site', role: 'field' },
  { title: 'El parte vuelve a la oficina', detail: 'Consulta el informe final, descárgalo y revisa los tiempos de la intervención.', shot: 'wide', role: 'report' },
]

function liveStep(state: Demo) {
  switch (state.phase) {
    case 'routing':
    case 'awaitGuard':
    case 'review': return 2
    case 'negotiating': return 3
    case 'confirmed':
    case 'travelling': return 4
    case 'arrived':
    case 'working':
    case 'pendingClose': return 5
    case 'finished': return 6
    default: return 1
  }
}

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

function CaseExperience({ state, previewRole, intake, leavePreview }: { state: Demo; previewRole?: Role; intake: 'office' | 'field'; leavePreview: () => void }) {
  const workspace = useDemo()
  const now = useClock()
  const [manualRole, setManualRole] = useState<Role>()
  const assignedRole = state.phase === 'incoming' && ['normal', 'urgent'].includes(state.type) ? intake : recommendedView(state)
  const role = previewRole ?? manualRole ?? assignedRole
  const [selectedWorker, setSelectedWorker] = useState<WorkerId>(workers[0].id)
  const owner = state.appointment?.worker ?? state.reservedBy ?? (state.phase === 'awaitGuard' ? state.guardWorker : undefined)
  const worker = owner ?? selectedWorker
  const canTake = canClaim(workspace, state, worker, now)
  const notice = notices[state.type]
  const next = roles.find(item => item.id === assignedRole)!
  function openRole(nextRole: Role) {
    if (previewRole) leavePreview()
    setManualRole(nextRole)
  }

  return <>
    <div className="cinematic-role"><span>{roles.find(item => item.id === role)?.label}</span><small>{labels[state.phase]}</small></div>
    <div className="journey-roles" role="group" aria-label="Vista del aviso">{roles.map(({ id, label, Icon }) =>
      <button key={id} type="button" aria-pressed={id === role} onClick={() => openRole(id)}><Icon size={16} aria-hidden="true" />{label}</button>)}</div>
    {manualRole && role !== next.id && <button className="text-link journey-next" onClick={() => setManualRole(undefined)}>Continuar en {next.label} <ArrowRight size={16} /></button>}
    <div className={'device-frame ' + (role === 'field' || role === 'chat' ? 'device-phone' : 'device-desktop')}>
      <div className="device-bar" aria-hidden="true"><i /><i /><i /></div>
      <div className={'journey-device journey-device-' + role}>
      {role === 'office' && <>
        <Deadline state={state} workspace={workspace} now={now} />
        <OfficeActions key={state.phase} state={state} workspace={workspace} now={now} openRole={openRole} />
        <p role="status" className="action-feedback">{state.history.at(-1)?.text}</p>
        <details className="secondary-details"><summary>Expediente e historial</summary><p>{notice.description}</p><ClaimDetails type={state.type} /><Progress state={state} />{state.type === 'direct' && <ul>{directHistory.map(item => <li key={item}>{item}</li>)}</ul>}{state.type === 'diy' && <RouteComparison state={state} workspace={workspace} />}</details>
      </>}
      {role === 'chat' && <Conversation state={state} />}
      {role === 'field' && <>
        {owner ? <p className="journey-worker">{workerName(owner)}</p> : <label>Técnico<select value={selectedWorker} onChange={event => setSelectedWorker(event.target.value as WorkerId)}>
          {workers.map(person => <option key={person.id} value={person.id}>{person.name}</option>)}
        </select></label>}
        {canSeeJob(state, worker) ? <WorkerJob state={state} worker={worker} workspace={workspace} now={now} openChat={() => openRole('chat')} /> : canTake ?
          <button className="btn btn-primary" onClick={() => caseAction(state.type, {type: 'claim', actor: worker})}>Coger aviso {notice.id}</button> :
          <p>Este aviso todavía no está disponible para {workerName(worker)}.</p>}
      </>}
      {role === 'report' && <>
        {state.report ? <Report state={state} /> : <p>El parte se publica al cerrar la intervención desde la vista del trabajador.</p>}
        <Timings state={state} />
        {state.type === 'guard' && state.report && <p>{state.summarySentAt ? 'Resumen de WhatsApp enviado · ' + dateTime(state.summarySentAt) : 'Resumen de WhatsApp programado · ' + dateTime(state.summaryDueAt)}</p>}
      </>}
    </div>
    </div>
    <p className="sr-only" role="status">{notice.id} · {labels[state.phase]}</p>
  </>
}

export function MapExperience() {
  const workspace = useDemo()
  const [intake, setIntake] = useState<'office' | 'field'>('office')
  const [preview, setPreview] = useState<number>()
  const [playing, setPlaying] = useState(false)
  const [operation, setOperation] = useState<Operation>()
  const [requestedNotice, setRequestedNotice] = useState<{ type: Demo['type'] }>()
  const operationsPanel = useRef<HTMLElement>(null)
  const reset = useRef<HTMLDialogElement>(null)
  const [noticeType, setNoticeType] = useState<Demo['type']>(() => {
    const query = new URLSearchParams(location.search).get('aviso')
    return query && Object.hasOwn(workspace.cases, query) ? query as Demo['type'] : workspace.active
  })
  const followNotice = useCallback((type: Demo['type']) => {
    setNoticeType(type)
    setPreview(undefined)
    setPlaying(false)
  }, [])
  const live = workspace.cases[noticeType]
  const current = preview ?? liveStep(live)
  const guide = shots[current]

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      if (current === shots.length - 1) setPlaying(false)
      else setPreview(current + 1)
    }, 4200)
    return () => window.clearTimeout(timer)
  }, [playing, current])

  function leavePreview() {
    setPlaying(false)
    setPreview(undefined)
  }

  function openNotice(type: Demo['type']) {
    dispatch({ type: 'select', notice: type })
    setRequestedNotice({ type })
    leavePreview()
    document.getElementById('mapa-operativo')?.scrollIntoView({ block: 'start' })
  }

  function showOperation(id: Operation) {
    setOperation(operation === id ? undefined : id)
    if (operation !== id) requestAnimationFrame(() => operationsPanel.current?.scrollIntoView({ block: 'start' }))
  }

  function navigate(step: number) {
    setPlaying(false)
    setPreview(step)
  }

  const guidePanel = <section className="cinematic-guide" aria-label="Guía de la demo">
      <div className="cinematic-guide-inner">
        <div>
          <div className="cinematic-dots" role="group" aria-label="Etapas">{shots.map((item, index) =>
            <button type="button" key={item.title} aria-label={item.title} aria-current={index === current ? 'step' : undefined} onClick={() => navigate(index)} />)}</div>
          <strong>{guide.title}</strong><p>{guide.detail}</p>
        </div>
        <div className="cinematic-actions">
          <button onClick={() => navigate(Math.max(0, current - 1))} disabled={current === 0}>Anterior</button>
          <button onClick={() => { if (!playing && (preview === undefined || current === shots.length - 1)) setPreview(0); setPlaying(!playing) }}>{playing ? 'Pausar' : 'Reproducir'}</button>
          <button onClick={() => navigate(Math.min(shots.length - 1, current + 1))} disabled={current === shots.length - 1}>Siguiente</button>
          {preview === undefined ? <button onClick={() => reset.current?.showModal()}>Reiniciar</button> :
            <button onClick={leavePreview}>Volver al aviso</button>}
        </div>
      </div>
    </section>

  return <main className="shell workspace map-experience">
    <header className="cinematic-heading">
      <div><h1>De la alerta al informe</h1><p>Sigue una intervención de DASEF en la ciudad, desde el primer aviso hasta el parte firmado.</p></div>
      <div className="cinematic-intake" role="group" aria-label="Quién acepta el aviso">
        <button aria-pressed={intake === 'office'} onClick={() => { setIntake('office'); setPreview(undefined); setPlaying(false) }}>La oficina asigna</button>
        <button aria-pressed={intake === 'field'} onClick={() => { setIntake('field'); setPreview(undefined); setPlaying(false) }}>El trabajador acepta</button>
      </div>
    </header>
    <LiveMap guidePanel={guidePanel} shot={preview === undefined ? undefined : guide.shot}
      renderCoordination={preview === 3 ? (item, now) => <Coordination state={item} now={now} /> : undefined}
      previewStep={preview} onNotice={followNotice} requestedNotice={requestedNotice}
      renderCase={item => <CaseExperience key={item.type + intake} state={item} intake={intake} leavePreview={leavePreview} previewRole={preview === undefined ? undefined : guide.role} />}
      renderMilestones={(item, now) => <Milestones state={item} now={now} />} />
    <div className="journey-operations" role="group" aria-label="Gestión operativa">
      {operations.map(({ id, label, Icon }) => <button key={id} type="button" aria-expanded={operation === id}
        aria-controls="journey-operation" onClick={() => showOperation(id)}><Icon size={18} />{label}</button>)}
    </div>
    <section id="journey-operation" className="journey-operation" ref={operationsPanel} hidden={!operation} aria-label="Gestión operativa">
      {operation === 'tasks' && <TaskDashboard onSelect={openNotice} />}
      {operation === 'agenda' && <section className="panel side-panel office-agenda"><h2>Agenda operativa</h2><Agenda workspace={workspace} /></section>}
      {operation === 'fleet' && <FleetPanel embedded />}
      {operation === 'history' && <DirectionHistory onSelect={openNotice} />}
      {operation === 'guard' && <><section className="panel side-panel"><h2>Calendario y configuración de guardias</h2>
        <GuardConfig settings={workspace.guard} state={workspace.cases.guard} />
      </section><GuardSummary /></>}
    </section>
    <dialog ref={reset} className="reset-dialog"><form method="dialog"><h2>Reiniciar demostración</h2><p>Se reiniciarán los cinco avisos y sus relojes en este navegador.</p>
      <div className="actions"><button className="btn btn-light" autoFocus>Cancelar</button><button className="btn btn-primary" onClick={() => dispatch({ type: 'reset' })}>Reiniciar</button></div>
    </form></dialog>
  </main>
}
