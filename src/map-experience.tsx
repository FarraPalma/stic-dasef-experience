import { Suspense, memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BatteryFull, BellRing, Camera, Check, ChevronLeft, ChevronRight, ClipboardList, LayoutDashboard, MapPin, Moon, Pause, Play, RotateCcw, Signal, Smartphone, Sun } from 'lucide-react'
import type { CityFrame, CityLine } from './cinematic-city'
import { CityMap, cityMessage, cityHeight, cityWidth, cityRoute, connection, project, streetRoute } from './city-map'
import { deadline, remainingText, virtualClock } from './demo'
import { activeAssignee, availability, distance, workerPosition, workerStatus } from './field'
import { guidedDemo, groups, type GuidedStep } from './guided-demo'
import { CinematicCity } from './live'
import { simTime } from './planning'
import { isPriority, noticeTypes, notices, priorities, time, workerName, workers, type NoticeType, type Point } from './scenarios'
import { noticeKey, slideOrigin } from './navigation'
import { useDemo } from './store'
import { serviceOutcome } from './timing'
import { Appointment, MessageList, Status, TypeTag, type Recipient } from './views'
import './map-experience.css'

const office: Point = [3, 5]
const perspectives = [
  { id: 'client', label: 'Cliente' },
  { id: 'worker', label: 'Trabajador' },
  { id: 'office', label: 'Oficina' },
] as const

function JourneyClock({ step, previous, type, opening }: {
  step: GuidedStep; previous?: GuidedStep; type: NoticeType; opening: boolean
}) {
  const state = step.workspace.cases[type]
  const [displayTime, setDisplayTime] = useState(step.now)
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    if (!previous || preference.matches || previous.now === step.now) {
      setDisplayTime(step.now)
      return
    }
    const start = performance.now()
    const from = previous.now
    let frame = requestAnimationFrame(function tick(at) {
      const progress = preference.matches ? 1 : Math.max(0, Math.min(1, (at - start) / 650))
      setDisplayTime(from + (step.now - from) * progress)
      if (progress < 1) frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [step.now, previous])
  const actual = virtualClock(simTime(state, step.now))
  const limit = deadline(state)
  return <div className="journey-map-caption">
    <span>{type === 'guard' ? <Moon size={16} /> : <Sun size={16} />}<time>{actual}</time><small>{type === 'guard' ? 'Turno nocturno' : 'Hora simulada'}</small></span>
    {!opening && isPriority(type) && limit !== undefined && <span className="journey-count" key={state.phase}>
      <small>Llegada desde recepción · {priorities[type] / 60} h</small>
      <strong>{state.arrivedAt === undefined ? remainingText(limit - displayTime) : serviceOutcome(state)}</strong>
    </span>}
    {!opening && <span className="journey-map-address"><MapPin size={16} /> {notices[type].area}</span>}
  </div>
}

const GuidedMap = memo(function GuidedMap({ step, previous, type, opening, paused }: {
  step: GuidedStep; previous?: GuidedStep; type: NoticeType; opening: boolean; paused: boolean
}) {
  const { workspace, now } = step
  const state = workspace.cases[type]
  const notice = notices[type]
  const prior = previous?.workspace.cases[type]
  const owner = opening ? undefined : activeAssignee(state)
  const night = type === 'guard'
  const frame: CityFrame = {
    shot: step.shot, night, featured: owner, snapshot: true, paused,
    focus: opening ? undefined : step.shot === 'close' ? office : notice.location,
    markers: [
      { id: 'office', point: office, color: '#102638', label: state?.type === 'guard' && state.report ? 'Dirección' : 'Oficina' },
      ...workers.map(worker => {
        const available = workerStatus(workspace, worker.id, now) === 'available' && owner !== worker.id
        return { id: worker.id, point: workerPosition(workspace, worker.id, now), color: available ? '#0d8078' : '#9d611c',
          label: worker.name + (owner === worker.id ?
            state.appointment ? ' · Asignado' : state.reservedBy ? ' · Reservado' : ' · De guardia' : available ? ' · Libre' : ' · Ocupado') }
      }),
      ...opening ? [] : [{ id: type, point: notice.location, color: state.report ? '#0d8078' : '#b53c47', label: notice.id + (state.report ? ' · Finalizado' : ''), selected: true }],
    ],
    lines: [],
  }
  if (!opening && state.departurePoint && owner) {
    const points = cityRoute(state.departurePoint, notice.location)
    if (points.length > 1) {
      frame.lines.push({ id: 'active-route', points, color: '#a7ebd8' })
      if (step.shot === 'route') frame.drive = { id: owner, points }
    }
  } else if (step.shot === 'assignment') {
    frame.lines = workers.filter(worker => owner ? worker.id === owner : availability(workspace, state, worker.id, now))
      .map(worker => ({ id: worker.id, points: [workerPosition(workspace, worker.id, now), notice.location], color: '#0d8078', arc: true }))
      .filter(line => distance(line.points[0], line.points[1]) > 0)
  }
  if (!opening && previous) {
    const updates = state.messages.slice(prior?.messages.length ?? 0)
    const recipient = step.role === 'client' ? 'agent' : step.role === 'alerts' ? 'office' : step.role === 'worker' ? 'worker' : undefined
    const message = updates.filter(item => item.from === recipient).at(-1) ?? updates.at(-1)
    const actor = message?.to ?? owner
    frame.message = cityMessage(state, message, actor ? workerPosition(workspace, actor, now) : notice.location, state.messages.length)
  }

  const route = (line: CityLine) => line.arc ? connection(line.points[0], line.points[1]) : streetRoute(line.points)
  const fallback = <svg viewBox={`0 0 ${cityWidth} ${cityHeight}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Plano de la ciudad y posiciones simuladas">
    <CityMap />
    {night && <rect x={-cityWidth} y={-cityHeight} width={cityWidth * 3} height={cityHeight * 3} fill="#102638" opacity=".53" />}
    {frame.lines.map(line => <g key={line.id}>
      {!line.arc && <path d={route(line)} stroke="#102638" strokeWidth="7" strokeLinejoin="round" fill="none" />}
      <path d={route(line)} stroke={line.color} strokeWidth={line.arc ? 2 : 4} strokeDasharray={line.arc ? '5 5' : undefined} strokeLinejoin="round" fill="none" />
    </g>)}
    {frame.markers.map(marker => {
      const [x, y] = project(marker.point)
      const beside = !marker.selected && (step.shot === 'site' || step.shot === 'close') &&
        distance(marker.point, notice.location) === 0
      const close = !marker.selected && frame.markers.some(item => {
        const [otherX, otherY] = project(item.point)
        return item.selected && Math.hypot(otherX - x, otherY - y) < 50
      })
      const labelY = close ? 26 : -15
      return <g key={marker.id} transform={`translate(${x} ${y})`}>
        {beside && <path d="M0 0H19" stroke="#102638" />}
        <circle cx={beside ? 19 : 0} r={marker.selected ? 8 : 6} fill={marker.color} stroke="white" strokeWidth="2" />
        <path d={`M${beside ? 19 : 0} 0V${labelY}`} stroke="#102638" />
        <text x={beside ? 19 : 0} y={labelY} textAnchor="middle" paintOrder="stroke" stroke="#102638" strokeWidth="5" strokeLinejoin="round" fill="white" fontSize="11" fontWeight="700">{marker.label}</text>
      </g>
    })}
  </svg>

  return <section id="mapa-recorrido" className="journey-map" aria-label="Mapa del recorrido" tabIndex={-1}>
    <div className="journey-map-viewport" data-night={night}>
      <Suspense fallback={<div className="cinematic-loading">{fallback}</div>}><CinematicCity frame={frame} fallback={fallback} /></Suspense>
    </div>
    <JourneyClock step={step} previous={previous} type={type} opening={opening} />
    <p className="sr-only">{frame.markers.map(marker => marker.label).join('. ')}</p>
    {!opening && state.departurePoint && step.shot === 'route' && !frame.drive && <p className="journey-route-status">Trayecto no disponible</p>}
  </section>
})

function JourneyDevice({ step, type, opening, perspective, advance, openWorker, animate }: {
  step: GuidedStep; type: NoticeType; opening: boolean; perspective?: Recipient | 'field'; advance: () => void; openWorker: () => void; animate: boolean
}) {
  const state = step.workspace.cases[type]
  const notice = notices[type]
  const owner = opening ? undefined : activeAssignee(state)
  const slot = state.appointment ?? state.offer
  const suggested = step.role === 'client' || step.role === 'worker' ? step.role : step.role === 'alerts' ? 'office' : undefined
  const recipient = perspective === 'field' ? undefined : perspective ?? suggested
  const report = !perspective && step.role === 'report' ? state.report : undefined
  const field = perspective === 'field' || (!perspective && step.role === 'field')
  const phone = Boolean(recipient && recipient !== 'office') || field
  const label = recipient ? 'WhatsApp · ' + perspectives.find(item => item.id === recipient)?.label :
    report && type === 'guard' ? 'Dirección · Parte digital' : report ? 'Oficina · Parte digital' : field ? 'App del trabajador' : 'Centro de operaciones'
  const needsField = state.phase === 'awaitGuard' || state.phase === 'travelling' || state.phase === 'arrived'
  const workerCard = recipient === 'worker' && !opening && owner !== undefined &&
    state.messages.some(message => message.from === 'worker' && message.to === owner)
  const action = perspective && perspective !== 'field' ? workerCard ? 'Abrir intervención' : undefined :
    needsField && !field && step.action ? 'Ver al trabajador' :
    perspective === 'field' && !needsField ? undefined : step.action
  const openApp = (needsField && !field) || Boolean(perspective === 'worker' && workerCard)
  return <div className={'journey-device-frame ' + (phone ? 'journey-phone' : 'journey-desktop')}>
    {!phone && <div className="journey-device-bar" aria-hidden="true"><i /><i /><i /></div>}
    <div className={'journey-device-screen' + (recipient ? ' journey-chat' : '')}>
      {phone && <div className="journey-phone-status"><time>{virtualClock(simTime(state, step.now))}</time>
        <span aria-hidden="true"><Signal size={14} /><BatteryFull size={17} /></span></div>}
      <header key={recipient ?? (field ? 'field' : 'office')} className={recipient ? 'chat-head' : 'journey-screen-head'}>
        {recipient ? <span className="avatar chat-avatar">{recipient === 'client' ? notice.customer.split(' ').map(word => word[0]).slice(0, 2).join('') : 'DA'}</span> :
          field ? <Smartphone size={17} /> : report ? <ClipboardList size={17} /> : <LayoutDashboard size={17} />}
        <div><strong>{label}</strong>{recipient === 'client' && <small>{notice.customer}</small>}{(field || recipient === 'worker') && owner && <small>{workerName(owner)}</small>}</div>
      </header>
      <div className="journey-device-body" tabIndex={recipient && !opening ? 0 : undefined}>
      {recipient === 'worker' && !opening && state.phase === 'awaitGuard' && state.responseBy !== undefined &&
        <p className="journey-response journey-count">Plazo de respuesta <strong>{remainingText(state.responseBy - step.now)}</strong></p>}
      {recipient && !opening ? <MessageList state={state} workspace={step.workspace} recipient={recipient} now={step.now} compact animate={animate} /> :
        <div className="journey-screen-content">
          {opening ? <><BellRing size={23} /><h3>Esperando avisos</h3></> : <>
            <div className="journey-status-line"><TypeTag type={type} /><Status state={state} /></div>
            <div><small>{notice.id}</small><h3>{notice.title}</h3><p>{notice.customer} · {notice.address}</p></div>
            {!report && state.phase !== 'pendingClose' && slot && <Appointment slot={slot} arrival={isPriority(type)} />}
            {!report && !slot && type === 'guard' && state.responseBy !== undefined && <p className="journey-count">Responder en <strong>{remainingText(state.responseBy - step.now)}</strong></p>}
            {state.phase === 'pendingClose' && <ul className="journey-report-fields"><li><Check size={15} /> Informe, resultado y material</li><li><Camera size={15} /> Foto de la intervención</li><li><Check size={15} /> Firma o justificación</li></ul>}
            {report && <div className="journey-report-preview"><figure><img src={report.photos[0].data} alt="" /><figcaption>Ilustración de ejemplo</figcaption></figure><div>
              <strong>{report.result} · {report.materials}</strong><p>{report.notes}</p><small>{report.justification}</small>
            </div></div>}
            {report && <dl className="journey-report-times">
              <div><dt>Desplazamiento</dt><dd>{remainingText(state.arrivedAt! - state.departedAt!)}</dd></div>
              <div><dt>Trabajo real</dt><dd>{remainingText(state.workEndedAt! - state.workStartedAt!)}</dd></div>
              <div><dt>Cierre</dt><dd>{remainingText(state.closedAt! - state.workEndedAt!)}</dd></div>
            </dl>}
            {report && type === 'guard' && <p>Resumen por WhatsApp programado a las {time(step.workspace.guard.summaryAt)}.</p>}
          </>}
        </div>}
      </div>
      {(action || phone) && <div className="journey-screen-action">
        {action && <button className="btn btn-primary" onClick={openApp ? openWorker : advance}>{action} <ArrowRight size={16} /></button>}
      </div>}
      {phone && <div className="journey-phone-home" aria-hidden="true" />}
    </div>
  </div>
}

export function GuidedJourney() {
  const [type, setType] = useState<NoticeType>(() => noticeKey(new URLSearchParams(location.search).get('aviso')) ?? 'normal')
  const [intake, setIntake] = useState<'office' | 'field'>('office')
  const [current, setCurrent] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [motionPaused, setMotionPaused] = useState(false)
  const [animateMessages, setAnimateMessages] = useState(false)
  const remaining = useRef<number | undefined>(undefined)
  const [perspective, setPerspective] = useState<Recipient | 'field'>()
  const liveGuard = useDemo().guard
  const [scenario, setScenario] = useState(() => ({ start: Date.now(), guard: liveGuard }))
  const script = useMemo(() => guidedDemo(type, intake, scenario.start, scenario.guard), [type, intake, scenario])
  const stageTitle = useRef<HTMLHeadingElement>(null)
  const device = useRef<HTMLDivElement>(null)
  const moveFocus = useRef(false)
  useLayoutEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    const action = device.current?.querySelector<HTMLButtonElement>('.journey-screen-action button')
    const target = action ?? stageTitle.current
    target?.focus({ preventScroll: true })
  }, [current, perspective])
  const previous = useRef({ current: -1, script })
  const contiguous = previous.current.script === script && previous.current.current + 1 === current
  useEffect(() => { previous.current = { current, script } }, [current, script])
  const step = script[current]
  const last = script.length - 1
  const manualMode = type === 'normal' || type === 'urgent'
  const from = slideOrigin()

  useEffect(() => {
    function hide() {
      if (document.hidden) {
        setPlaying(false)
        setMotionPaused(true)
      }
    }
    document.addEventListener('visibilitychange', hide)
    return () => document.removeEventListener('visibilitychange', hide)
  }, [])

  useEffect(() => {
    if (!playing || document.hidden) return
    const transition = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : step.shot === 'route' ? 4500 : 850
    const reading = /revisa|parte/i.test(step.title) || step.shot === 'route' ? 8000 : 6000
    const duration = remaining.current ?? reading + transition
    const end = performance.now() + duration
    const timer = window.setTimeout(() => {
      remaining.current = undefined
      if (current === last) setPlaying(false)
      else {
        setPerspective(undefined)
        setAnimateMessages(true)
        setCurrent(current + 1)
      }
    }, duration)
    return () => {
      window.clearTimeout(timer)
      if (remaining.current !== undefined) remaining.current = Math.max(0, end - performance.now())
    }
  }, [playing, current, last, step])

  function pause() {
    // Conserva incluso un resto de cero si se pausa justo al terminar la lectura.
    remaining.current ??= 0
    setPlaying(false)
    setMotionPaused(true)
    setAnimateMessages(false)
  }
  function navigate(index: number) {
    remaining.current = undefined
    setPlaying(false)
    setMotionPaused(false)
    setAnimateMessages(index === current + 1)
    setCurrent(index)
    setPerspective(undefined)
  }
  function choosePerspective(next?: Recipient | 'field') {
    pause()
    setPerspective(next)
  }

  return <main className="guided-journey" aria-label="Recorrido de un aviso">
    <header className="journey-header">
      <div className="journey-stage-copy">
        <a className="journey-return" href={'/presentacion?diapositiva=' + (from ?? '9')}><ArrowLeft size={16} /> Volver a diapositiva {from ?? 9}</a>
        <h1 className="sr-only">Recorrido de un aviso</h1>
        <div aria-live="polite">
          <div className="journey-stage-title"><h2 ref={stageTitle} tabIndex={-1}>{step.title}</h2><span>Paso {current + 1} de {script.length}</span></div>
          <p>{step.detail}</p>
        </div>
      </div>
      <div className="journey-options">
        <label>Tipo de aviso<select value={type} onChange={event => { setType(event.target.value as NoticeType); navigate(0) }}>
          {Object.entries(noticeTypes).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select></label>
        <label>Asignación<select aria-label="Asignación" value={manualMode ? intake : type === 'guard' ? 'guard' : 'office'} disabled={!manualMode}
          onChange={event => { setIntake(event.target.value as 'office' | 'field'); navigate(0) }}>
          {type === 'guard' ? <option value="guard">Titular del turno</option> : <>
            <option value="office">Desde oficina</option>{manualMode && <option value="field">Aceptación del trabajador</option>}
          </>}
        </select></label>
      </div>
    </header>
    <div className="journey-composition">
      <GuidedMap step={step} previous={contiguous ? script[current - 1] : undefined} type={type} opening={current === 0} paused={motionPaused} />
      <section className="journey-context" aria-label="Dispositivos del aviso">
        <div className="journey-views" role="group" aria-label="Perspectivas de WhatsApp">
          <button type="button" aria-pressed={!perspective || perspective === 'field'} onClick={() => choosePerspective()}>Etapa</button>
          {perspectives.map(({ id, label }) => <button key={id} type="button" aria-pressed={perspective === id}
            title={'WhatsApp · ' + label} onClick={() => choosePerspective(id)}>{label}</button>)}
        </div>
        <div ref={device} className="journey-device-transition" >
          <JourneyDevice step={step} type={type} opening={current === 0} perspective={perspective} animate={animateMessages} openWorker={() => { moveFocus.current = true; choosePerspective('field') }} advance={() => { moveFocus.current = true; navigate(Math.min(last, current + 1)) }} />
        </div>
      </section>
    </div>
    <div className="journey-navigation">
      <ol className="journey-timeline" aria-label="Línea temporal">
        {groups.map(group => <li key={group} data-current={step.group === group}>
          <button type="button" className="journey-group" disabled={!script.some(item => item.group === group)} onClick={() => navigate(script.findIndex(item => item.group === group))}>{group}</button>
          <div>{!script.some(item => item.group === group) && <small>No aplica</small>}{script.map((item, index) => item.group === group && <button type="button" key={item.title}
            aria-label={item.title} title={item.title} data-complete={index < current} aria-current={index === current ? 'step' : undefined}
            onClick={() => navigate(index)} />)}</div>
        </li>)}
      </ol>
      <div className="journey-controls" role="group" aria-label="Controles del recorrido">
        <button aria-label="Anterior" title="Anterior" onClick={() => navigate(current - 1)} disabled={current === 0}><ChevronLeft size={20} /></button>
        <button className="journey-play" disabled={!playing && current === last} onClick={() => {
          if (playing) pause()
          else { setMotionPaused(false); setPlaying(true) }
        }}>{playing ? <Pause size={17} /> : <Play size={17} />}{playing ? 'Pausar' : 'Reproducir'}</button>
        <button aria-label="Siguiente" title="Siguiente" onClick={() => navigate(current + 1)} disabled={current === last}><ChevronRight size={20} /></button>
        <button aria-label="Reiniciar" title="Reiniciar" onClick={() => { setScenario({ start: Date.now(), guard: liveGuard }); navigate(0) }}><RotateCcw size={17} /></button>
      </div>
    </div>
  </main>
}
