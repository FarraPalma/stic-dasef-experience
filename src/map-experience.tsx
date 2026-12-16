import { Coordination } from './coordination'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, CalendarDays, ClipboardList, LayoutDashboard, MessageCircle, Smartphone, Truck } from 'lucide-react'
import { guidedDemo, type GuidedStep } from './guided-demo'
import { simTime } from './planning'
import { DirectionHistory, GuardSummary, LiveMap } from './live'
import { Agenda, GuardConfig, ClaimDetails, Conversation, Deadline, OfficeActions, Progress, RouteComparison, WorkerJob } from './views'
import { Report } from './reports'
import { Timings, dateTime } from './timing'
import { canClaim, canSeeJob } from './field'
import { labels, remainingText, virtualClock, type Demo } from './demo'
import { directHistory, notices, slotText, workerName, workers, type WorkerId } from './scenarios'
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
  const phases = [
    ['Recepción y aceptación', state.receivedAt, state.acceptedAt],
    ['Coordinación y asignación', state.acceptedAt, state.assignedAt],
    ['Desplazamiento', state.departedAt, state.arrivedAt],
    ['Intervención', state.workStartedAt, state.workEndedAt],
    ['Cierre del parte', state.workEndedAt, state.closedAt],
  ] as const
  const total = (state.closedAt ?? now) - state.receivedAt
  return <section className="journey-milestones" aria-label="Hitos del aviso">
    <ul className="guided-times">{phases.map(([label, from, to]) => <li key={label} data-recorded={to !== undefined}>
      <span>{label}</span><strong>{from !== undefined && to !== undefined ? remainingText(to - from) : '—'}</strong>
    </li>)}</ul>
    <div className="guided-track" aria-hidden="true">{phases.map(([label, from, to]) =>
      from !== undefined && to !== undefined && to > from && <span key={label} style={{ width: Math.min(100, (to - from) / Math.max(1, total) * 100) + '%' }} />)}</div>
    <details className="guided-events"><summary>Ver los ocho hitos</summary>
      <ol>{events.map(([label, at]) => <li key={label} data-recorded={at !== undefined}>
        <strong>{label}</strong><span>{at === undefined ? 'Pendiente' : remainingText(at - state.receivedAt)}</span>
        {at !== undefined && <time className="sr-only" dateTime={new Date(at).toISOString()}>{dateTime(at)}</time>}
      </li>)}</ol>
    </details>
  </section>
}

function GuidedDevice({ step, state, opening, advance, operate }: {
  step: GuidedStep; state: Demo; opening: boolean; advance: () => void; operate: () => void
}) {
  const role = roles.find(item => item.id === step.role)!
  const notice = notices[state.type]
  const slot = state.appointment ?? state.offer
  const worker = state.appointment?.worker ?? state.reservedBy ?? state.guardWorker
  const phone = step.role === 'chat' || step.role === 'field'
  const messages = state.messages.filter(item => item.from === 'agent' || item.from === 'client')
  return <>
    <div className="guided-who"><span><role.Icon size={22} /></span><div><strong>{role.label}</strong><small>{opening ? 'Panorámica de la flota' : 'Reproducción guiada'}</small></div></div>
    <p className="guided-explanation">{step.detail}</p>
    <div className={'device-frame ' + (phone ? 'device-phone' : 'device-desktop')}>
      <div className="device-bar" aria-hidden="true"><i /><i /><i /></div>
      <div className={'journey-device guided-device guided-device-' + role.id}>
        <div className="guided-device-header">{step.role === 'chat' ? notice.customer : step.role === 'field' ? worker ? workerName(worker) : 'Equipo de campo' : 'Centro de control · DASEF'}</div>
        <div className="guided-device-content">
          {opening ? <><h2>Sin alertas nuevas</h2><p>El panel avisa en cuanto entra una.</p></> : <>
            <div className="guided-ticket"><span>{notice.id}</span><strong>{labels[state.phase]}</strong><h2>{notice.title}</h2><p>{notice.address}</p></div>
            {slot && step.role !== 'chat' && <p className="guided-slot">{slotText(slot)}{worker ? ' · ' + workerName(worker) : ''}</p>}
            {step.role === 'chat' && <div className="guided-messages">{messages.slice(-3).map((item, index) =>
              <p key={index} data-client={item.from === 'client'}>{item.text}</p>)}</div>}
            {state.phase === 'pendingClose' && <ul className="guided-checklist"><li>Trabajo realizado y resultado</li><li>Material y evidencia</li><li>Firma o justificación</li></ul>}
            {state.report && <Report state={state} />}
          </>}
          {step.action && <button className="btn guided-primary" onClick={advance}>{step.action}</button>}
        </div>
      </div>
    </div>
    {!opening && <button className="guided-operate" onClick={operate}>Operar este aviso <ArrowRight size={16} /></button>}
  </>
}

function CaseExperience({ state, intake }: { state: Demo; intake: 'office' | 'field' }) {
  const workspace = useDemo()
  const now = useClock()
  const [manualRole, setManualRole] = useState<Role>()
  const assignedRole = state.phase === 'incoming' && ['normal', 'urgent'].includes(state.type) ? intake : recommendedView(state)
  const role = manualRole ?? assignedRole
  const [selectedWorker, setSelectedWorker] = useState<WorkerId>(workers[0].id)
  const owner = state.appointment?.worker ?? state.reservedBy ?? (state.phase === 'awaitGuard' ? state.guardWorker : undefined)
  const worker = owner ?? selectedWorker
  const canTake = canClaim(workspace, state, worker, now)
  const notice = notices[state.type]
  const next = roles.find(item => item.id === assignedRole)!
  const ActiveIcon = roles.find(item => item.id === role)!.Icon
  function openRole(nextRole: Role) {
    setManualRole(nextRole)
  }

  return <>
    <div className="guided-who"><span><ActiveIcon size={22} /></span><div><strong>{roles.find(item => item.id === role)?.label}</strong><small>{labels[state.phase]}</small></div></div>
    <div className="journey-roles" role="group" aria-label="Vista del aviso">{roles.map(({ id, label, Icon }) =>
      <button key={id} type="button" aria-pressed={id === role} onClick={() => openRole(id)}><Icon size={16} aria-hidden="true" />{label}</button>)}</div>
    {manualRole && role !== next.id && <button className="text-link journey-next" onClick={() => setManualRole(undefined)}>Continuar en {next.label} <ArrowRight size={16} /></button>}
    <div className={'device-frame ' + (role === 'field' || role === 'chat' ? 'device-phone' : 'device-desktop')}>
      <div className="device-bar" aria-hidden="true"><i /><i /><i /></div>
      <div className={'journey-device journey-device-' + role}>
      {role === 'office' && <>
        <div className="guided-ticket"><span>{notice.id}</span><strong>{labels[state.phase]}</strong><h2>{notice.title}</h2></div>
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

function MapClock({ state, replay, welcome }: { state: Demo; replay?: GuidedStep; welcome: boolean }) {
  const clock = useClock()
  const now = replay?.now ?? clock
  return <>
    <div className="guided-clock"><strong>{virtualClock(simTime(state, welcome ? state.receivedAt : state.closedAt ?? now))}</strong>
      <small>{welcome ? 'Esperando avisos' : remainingText((state.closedAt ?? now) - state.receivedAt) + ' desde recepción'}</small></div>
    {!welcome && state.phase === 'finished' && <div className="guided-result">
      <strong>De alerta a informe en <em>{remainingText(state.closedAt! - state.receivedAt)}</em></strong>
      <span>{state.calls} {state.calls === 1 ? 'llamada' : 'llamadas'} · Parte disponible en oficina</span>
    </div>}
  </>
}

export function MapExperience() {
  const workspace = useDemo()
  const [intake, setIntake] = useState<'office' | 'field'>('office')
  const [preview, setPreview] = useState<number>()
  const [welcome, setWelcome] = useState(() => !new URLSearchParams(location.search).has('aviso'))
  const [start] = useState(Date.now)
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
  const intakeChoice = noticeType === 'normal' || noticeType === 'urgent'
  const scenarioIntake = intakeChoice ? intake : noticeType === 'guard' ? 'field' : 'office'
  const script = useMemo(() => guidedDemo(noticeType, scenarioIntake, start), [noticeType, scenarioIntake, start])
  const replay = preview === undefined ? undefined : script[preview]
  const current = preview ?? (welcome ? 0 : Math.max(1, script.findIndex(step => step.workspace.cases[noticeType].phase === live.phase)))
  const guide = script[current]
  const shown = replay?.workspace.cases[noticeType] ?? live
  const operating = !welcome && !replay

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      if (current === script.length - 1) setPlaying(false)
      else setPreview(current + 1)
    }, 4200)
    return () => window.clearTimeout(timer)
  }, [playing, current, script.length])

  function leavePreview() {
    setPlaying(false)
    setPreview(undefined)
    setWelcome(false)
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
          <div className="cinematic-dots" role="group" aria-label="Etapas">{script.map((item, index) =>
            <button type="button" key={item.title} aria-label={item.title} aria-current={index === current ? 'step' : undefined} onClick={() => navigate(index)} />)}</div>
          <small className="guided-step-number">Paso {current + 1} de {script.length}</small><strong>{guide.title}</strong><p>{guide.detail}</p>
        </div>
        <div className="cinematic-actions">
          <button onClick={() => navigate(Math.max(0, current - 1))} disabled={current === 0}>Anterior</button>
          <button onClick={() => { if (!playing && (preview === undefined || current === script.length - 1)) setPreview(0); setPlaying(!playing) }}>{playing ? 'Pausar' : 'Reproducir'}</button>
          <button onClick={() => navigate(Math.min(script.length - 1, current + 1))} disabled={current === script.length - 1}>Siguiente</button>
          <button onClick={() => { setPlaying(false); setPreview(undefined); setWelcome(true) }}>Reiniciar</button>
          {replay && <button onClick={leavePreview}>Volver al aviso</button>}
        </div>
      </div>
    </section>

  return <main className="shell workspace map-experience">
    <header className="cinematic-heading">
      <div><h1>De la alerta al informe</h1><p>Sigue el aviso {notices[noticeType].id} por la ciudad y mira qué ve cada persona en su pantalla.</p></div>
      <div className="cinematic-intake" role="group" aria-label="Quién acepta el aviso">
        <button aria-pressed={scenarioIntake === 'office'} disabled={!intakeChoice && scenarioIntake !== 'office'} onClick={() => { setIntake('office'); setPreview(undefined); setPlaying(false); setWelcome(true) }}>La oficina asigna</button>
        <button aria-pressed={scenarioIntake === 'field'} disabled={!intakeChoice && scenarioIntake !== 'field'} onClick={() => { setIntake('field'); setPreview(undefined); setPlaying(false); setWelcome(true) }}>El trabajador acepta</button>
      </div>
    </header>
    <LiveMap shot={replay?.shot ?? (welcome ? 'wide' : undefined)} replay={replay} welcome={!replay && welcome}
      renderCoordination={operating && (live.phase === 'negotiating' || live.phase === 'review') ? (item, now) => <details className="guided-coordination"><summary>Ver oficina, WhatsApp y trabajador</summary><Coordination state={item} now={now} /></details> : undefined}
      previewStep={preview} onNotice={followNotice} requestedNotice={requestedNotice}
      mapOverlay={<MapClock state={shown} replay={replay} welcome={welcome && !replay || preview === 0} />}
      renderCase={item => operating
        ? <CaseExperience key={item.type + scenarioIntake} state={item} intake={scenarioIntake} />
        : <GuidedDevice key={preview ?? 'welcome'} step={replay ?? script[0]} state={item} opening={preview === undefined || preview === 0}
            advance={() => preview === undefined ? leavePreview() : navigate(Math.min(preview + 1, script.length - 1))}
            operate={leavePreview} />}
      renderMilestones={(item, now) => <Milestones state={item} now={now} />} />
    {guidePanel}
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
      </section><GuardSummary /><button className="btn btn-light" onClick={() => reset.current?.showModal()}>Reiniciar avisos operativos</button></>}
    </section>
    <dialog ref={reset} className="reset-dialog"><form method="dialog"><h2>Reiniciar demostración</h2><p>Se reiniciarán los cinco avisos y sus relojes en este navegador.</p>
      <div className="actions"><button className="btn btn-light" autoFocus>Cancelar</button><button className="btn btn-primary" onClick={() => dispatch({ type: 'reset' })}>Reiniciar</button></div>
    </form></dialog>
  </main>
}
