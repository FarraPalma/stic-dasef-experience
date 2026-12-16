import { Fragment, Suspense, lazy, useEffect, useState, type ReactNode } from 'react'
import { FleetPanel, FleetMapLabel } from './fleet'
import { ArrowRight, MapPin, Truck } from 'lucide-react'
import { labels, type Demo } from './demo'
import { approach, availability, canClaim, canSeeJob, workerPosition, workerStatus } from './field'
import type { GuidedStep } from './guided-demo'
import { calendar } from './planning'
import { days, notices, noticeTypes, workerName, workers, time, type NoticeType, type Point, type WorkerId } from './scenarios'
import { caseAction, dispatch, useClock, useDemo } from './store'
import { dateTime } from './timing'
import { Report } from './reports'
import { useVisualTime } from './useVisualTime'
import type { CityFrame, CityLine } from './cinematic-city'
import { CityMap, cityHeight, cityWidth, connection, project, streetRoute } from './city-map'
import { TaskDashboard, SectionNav, useSection, isActiveWork } from './tasks'

const CinematicCity = lazy(() => import('./cinematic-city').then(module => ({ default: module.CinematicCity })))

const px = (value: number) => 35 + value * 66
const py = (value: number) => 475 - value * 53
export function RoutePreview({ from, to }: { from: Point; to: Point }) {
  return <svg viewBox="0 0 640 520" className="route-preview" role="img" aria-label="Ubicación y recorrido simulado">
    <rect width="640" height="520" rx="14" fill="#e8f1ed" />
    {Array.from({ length: 10 }, (_, i) => <g key={i} stroke="#fff" strokeWidth="9">
      <path d={'M' + (i * 66 + 35) + ' 0V520'} /><path d={'M0 ' + (i * 53 - 2) + 'H640'} />
    </g>)}
    <path d={`M${px(from[0])},${py(from[1])} H${px(to[0])} V${py(to[1])}`} stroke="#0d8078" strokeWidth="9" fill="none" />
    <circle cx={px(from[0])} cy={py(from[1])} r="15" fill="#102638" />
    <circle cx={px(to[0])} cy={py(to[1])} r="17" fill="#c74a50" stroke="white" strokeWidth="5" />
  </svg>
}

export function LiveMap({ worker, renderCase, renderMilestones, shot, previewStep, onNotice, requestedNotice, renderCoordination, replay, welcome, mapOverlay }: {
  worker?: WorkerId
  replay?: GuidedStep
  welcome?: boolean
  mapOverlay?: ReactNode
  renderCoordination?: (state: Demo, now: number) => ReactNode
  renderCase?: (state: Demo) => ReactNode
  renderMilestones?: (state: Demo, now: number) => ReactNode
  shot?: CityFrame['shot']
  previewStep?: number
  onNotice?: (type: NoticeType) => void
  requestedNotice?: { type: NoticeType }
}) {
  const liveWorkspace = useDemo()
  const liveNow = useClock()
  const now = replay?.now ?? liveNow
  const workspace = replay?.workspace ?? liveWorkspace
  const visualNow = useVisualTime(workspace, now)
  const [selected, setSelected] = useState<NoticeType>(() => {
    const query = new URLSearchParams(location.search).get('aviso')
    return query && Object.hasOwn(notices, query) ? query as NoticeType : workspace.active
  })
  const [type, setType] = useState('all')
  const [status, setStatus] = useState('all')
  const [priority, setPriority] = useState('all')
  const [person, setPerson] = useState('all')
  const [routeDay, setRouteDay] = useState('0')
  useEffect(() => {
    if (!requestedNotice) return
    setSelected(requestedNotice.type)
    setType('all')
    setStatus('all')
    setPriority('all')
    setPerson('all')
  }, [requestedNotice])
  const visible = Object.values(liveWorkspace.cases).filter(state =>
    (!worker || canSeeJob(state, worker) || canClaim(workspace, state, worker, now)) &&
    (type === 'all' || state.type === type) && (status === 'all' || state.phase === status) &&
    (priority === 'all' || (priority === 'priority' ? ['urgent', 'guard'].includes(state.type) : !['urgent', 'guard'].includes(state.type))) &&
    (person === 'all' || (state.appointment?.worker ?? state.reservedBy ?? state.guardWorker) === person))
  const liveState = visible.find(item => item.type === selected) ?? visible[0]
  const activeType = liveState?.type
  const state = activeType ? workspace.cases[activeType] : undefined
  useEffect(() => { if (activeType) onNotice?.(activeType) }, [activeType, onNotice])
  const fleet = workers.filter(item => (!worker || worker === item.id) && (person === 'all' || item.id === person))
  const ranking = state ? fleet.map(item => ({ ...item, ...approach(workspace, state, item.id, now), available: availability(workspace, state, item.id, now) }))
    .sort((a, b) => Number(b.available) - Number(a.available) || a.eta - b.eta) : []
  const agenda = calendar(workspace)
  const destination = state ? notices[state.type].location : undefined
  const assigned = state?.appointment?.worker ?? state?.reservedBy ?? state?.guardWorker
  const office: Point = [3, 5]
  function markerPosition(point: Point) {
    const [x, y] = project(point)
    return { left: x / cityWidth * 100 + '%', top: y / cityHeight * 100 + '%' }
  }
  function select(notice: NoticeType) { setSelected(notice); dispatch({ type: 'select', notice }) }
  const picker = state && <label>Aviso seleccionado<select value={state.type} onChange={event => select(event.target.value as NoticeType)}>{visible.map(item => <option key={item.type} value={item.type}>{notices[item.type].id} · {notices[item.type].title}</option>)}</select></label>
  const map = <>
      <svg viewBox={`0 0 ${cityWidth} ${cityHeight}`} preserveAspectRatio="none" aria-hidden="true">
        <CityMap />
        {fleet.map((item, i) => {
          const pos = workerPosition(workspace, item.id, visualNow)
          const planned = agenda.filter(stop => stop.worker === item.id && stop.day === Number(routeDay))
          return <path key={item.id} d={streetRoute([pos, ...planned.map(stop => stop.location)])} fill="none" stroke={i ? '#6d5392' : '#0d8078'} strokeWidth="2" strokeDasharray="5 6" opacity=".55" />
        })}
        {state && destination && ranking.filter(item => !assigned || item.id === assigned).map(item => {
          const from = assigned && state.departurePoint ? state.departurePoint : workerPosition(workspace, item.id, visualNow)
          const route = assigned && state.departedAt !== undefined
          return <path key={item.id} d={route ? streetRoute([from, destination]) : connection(from, destination)}
            className={route ? 'city-route' : 'city-arc'} stroke={route || item.available || assigned ? '#0d8078' : '#735e47'} opacity={route || item.available || assigned ? 1 : .55} fill="none" />
        })}
        {!worker && state && destination && state.messages.length > 0 && <path key={state.type + ':' + state.messages.length}
          d={connection(office, destination)} pathLength="1" className="city-message" fill="none" />}
      </svg>
      {!worker && <span className="city-office" style={markerPosition(office)}>Oficina</span>}
      <div className="city-legend"><span>Disponible</span><span>Ocupado</span><span>Aviso</span></div>
      {(welcome || previewStep === 0 ? [] : replay && state ? [state] : visible).map(item => {
        const pos = notices[item.type].location
        return <button key={item.type} className={'map-pin notice-' + item.type + (state?.type === item.type ? ' selected' : '')}
          style={markerPosition(pos)}
          aria-pressed={state?.type === item.type} title={notices[item.type].id + ' · ' + notices[item.type].title} aria-label={'Seleccionar ' + notices[item.type].id} onClick={() => select(item.type)}><MapPin size={20} /><span>{notices[item.type].id}</span></button>
      })}
      {fleet.map(item => {
        const pos = workerPosition(workspace, item.id, visualNow)
        const jobStatus = workerStatus(workspace, item.id, now)
        return <div key={item.id} className={'map-van ' + (jobStatus === 'available' ? 'van-free' : 'van-busy')} role="img" aria-label={item.name + ' · ' + (jobStatus === 'available' ? 'Disponible' : jobStatus === 'busy' ? 'Agenda ocupada' : labels[jobStatus])} style={markerPosition(pos)}>
          <Truck size={17} /><span>{item.initials}</span>
        </div>
      })}
  </>

  const frame: CityFrame = { shot: shot ?? (state?.phase === 'finished' ? 'wide' :
    state?.phase === 'travelling' ? 'route' :
    state && ['arrived', 'working', 'pendingClose'].includes(state.phase) ? 'site' :
    assigned ? 'assignment' : 'alert'), focus: destination, markers: [], lines: [] }
  if (renderCase) {
    frame.markers = [
      { id: 'office', point: office, color: '#102638', label: 'Oficina' },
      ...fleet.map(item => {
        const free = workerStatus(workspace, item.id, now) === 'available'
        return { id: item.id, point: workerPosition(workspace, item.id, visualNow), color: free ? '#129654' : '#e98720', label: item.name + (free ? ' · Libre' : ' · Ocupado') }
      }),
      ...(state && destination ? [{ id: state.type, point: destination, color: state.phase === 'finished' ? '#129654' : '#d33449',
        label: notices[state.type].id + ' · ' + labels[state.phase], selected: true }] : []),
    ]
    const routes: CityLine[] = fleet.flatMap(item => {
      const current = workerPosition(workspace, item.id, visualNow)
      const stops = agenda.filter(stop => stop.worker === item.id && stop.day === Number(routeDay))
      const [x, y] = current
      const points: Point[] = [current]
      let previous: Point = [x, y]
      for (const stop of stops) {
        points.push([stop.location[0], previous[1]], stop.location)
        previous = stop.location
      }
      return points.length > 1 ? [{ id: 'agenda-' + item.id, points, color: '#93aaa0' }] : []
    })
    if (state && destination) {
      if (state.phase === 'travelling' && assigned) {
        const position = workerPosition(workspace, assigned, visualNow)
        frame.focus = [(position[0] + destination[0]) / 2, (position[1] + destination[1]) / 2]
      }
      for (const item of ranking.filter(item => !assigned || item.id === assigned)) {
        const origin = state.departurePoint ?? workerPosition(workspace, item.id, visualNow)
        const moving = state.departedAt !== undefined && Boolean(assigned)
        routes.push({ id: item.id, points: moving ? [origin, [destination[0], origin[1]], destination] : [origin, destination],
          color: moving ? '#d5a900' : item.available || assigned ? '#16866e' : '#a39174', arc: !moving })
      }
      const message = state.messages.at(-1)
      if (message || state.report) {
        const recipient = message?.to ? workerPosition(workspace, message.to, visualNow) : destination
        const returned = state.phase === 'finished' || message?.from === 'client'
        frame.message = { id: state.type + ':' + state.messages.length + ':' + Boolean(state.report),
          from: returned ? destination : office, to: returned ? office : recipient, color: state.phase === 'finished' ? '#dfb713' : '#19b66b' }
      }
    }
    if (welcome) {
      frame.markers = frame.markers.filter(item => !item.selected)
      frame.lines = []
      frame.message = undefined
    }
    if (state && destination && replay && previewStep !== undefined) {
      const technician = ranking.find(item => item.id === assigned) ?? ranking[0]
      const origin = state.departurePoint ?? technician?.from
      if (previewStep === 0) frame.markers = frame.markers.filter(item => !item.selected)
      if (previewStep < 2) routes.splice(0, routes.length)
      if (technician && origin && previewStep > 1) {
        const path: Point[] = [origin, [destination[0], origin[1]], destination]
        frame.focus = replay.shot === 'route' ? [(origin[0] + destination[0]) / 2, (origin[1] + destination[1]) / 2] : destination
        if (replay.shot === 'route') {
          frame.drive = { id: technician.id, points: path }
        }
        if (replay.role === 'chat' || state.phase === 'finished') {
          frame.message = { id: state.type + ':preview:' + previewStep, from: state.phase === 'finished' ? destination : office,
            to: state.phase === 'finished' ? office : origin, color: state.phase === 'finished' ? '#dfb713' : '#19b66b' }
        }
      }
    }
    if (!welcome) frame.lines = routes
  }

  return <section id="mapa-operativo" className={'panel side-panel live-panel city-panel' + (renderCase ? ' city-journey' : '')} aria-label="DASEF Live">
    {!renderCase && <div className="panel-heading"><MapPin /><div><h2>DASEF Live</h2><p>Flota y recorridos simulados · Última actualización {dateTime(now)}</p></div></div>}
    <div className={renderCase ? 'cinematic-controls' : undefined}>
      {renderCase && picker}
    <details className="map-filters"><summary>Filtrar el mapa</summary><div className="inbox-filters">
      <label>Tipo<select aria-label="Tipo en mapa" value={type} onChange={event => setType(event.target.value)}><option value="all">Todos</option>{Object.entries(noticeTypes).map(([id, name]) => <option value={id} key={id}>{name}</option>)}</select></label>
      <label>Prioridad<select value={priority} onChange={event => setPriority(event.target.value)}><option value="all">Todas</option><option value="priority">Urgente / Guardia</option><option value="planned">Programada</option></select></label>
      <label>Estado<select value={status} onChange={event => setStatus(event.target.value)}><option value="all">Todos</option>{Object.entries(labels).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
      <label>Día del recorrido<select value={routeDay} onChange={event => setRouteDay(event.target.value)}>{days.map((day, i) => <option key={day.short} value={i}>{day.label}</option>)}</select></label>
      {!worker && <label>Trabajador<select value={person} onChange={event => setPerson(event.target.value)}><option value="all">Toda la flota</option>{workers.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}
    </div>
    </details>
    </div>
    <div className="live-grid">
      <div className="city-map-column">
        <div className="operational-map" role="group" aria-label="Mapa operativo interactivo">
          {renderCase ? <Suspense fallback={<div className="cinematic-loading">{map}</div>}>
            <CinematicCity frame={frame} fallback={map} />
          </Suspense> : map}
          {renderCase && <div className="cinematic-legend"><span>Libre</span><span>Ocupado</span><span>Aviso</span></div>}
          {mapOverlay}
        </div>
      </div>
    <div className="map-selection">{state ? <>
      {!renderCase && picker}
      {!welcome && !replay && <p>{notices[state.type].address} · {labels[state.phase]}</p>}
      {renderCase?.(state)}
      {!replay && !welcome && <><details className="city-candidates" open={renderCase ? undefined : true}><summary>Disponibilidad y trayectos</summary>
      {ranking.map((item, i) => <article className="map-worker" key={item.id}><strong>{item.name}{i === 0 && item.available && ' · Recomendado'}</strong>
        <p>{item.role} · {item.km} km · Trayecto {item.eta} min</p><p>{item.available ? 'Compatible con disponibilidad' : 'Sin disponibilidad o permiso para este aviso'}</p>
        {canClaim(workspace, state, item.id, now) && <button className={'btn ' + (i === 0 ? 'btn-primary' : 'btn-light')} onClick={() => caseAction(state.type, { type: 'claim', actor: item.id })}>{worker ? 'Coger siniestro' : 'Asignar trabajador'}</button>}
        {!worker && ['diy', 'direct'].includes(state.type) && state.phase === 'incoming' && item.available && <button className="btn btn-light" onClick={() => { caseAction(state.type, { type: 'worker', worker: item.id }); caseAction(state.type, { type: 'accept' }) }}>Preparar cita con este técnico</button>}
      </article>)}
      </details><a className="btn btn-light" href={worker ? '/demo/trabajador?aviso=' + state.type + '&trabajador=' + worker : '/demo/oficina?aviso=' + state.type} onClick={() => dispatch({ type: 'select', notice: state.type })}>{renderCase ? 'Abrir expediente en oficina' : 'Abrir intervención'} <ArrowRight size={16} /></a></>}
    </> : <p>No hay avisos con estos filtros.</p>}</div></div>
    {state && renderMilestones?.(state, now)}
    {state && renderCoordination?.(state, now)}
    <div className="map-fleet" aria-label="Estado de la flota">{fleet.map(person => {
      const status = workerStatus(workspace, person.id, now)
      return <span key={person.id}><strong>{person.initials}</strong>{person.name}<small><FleetMapLabel worker={person.id} /> · {status === 'available' ? 'Disponible' : status === 'busy' ? 'Agenda ocupada' : labels[status]}</small></span>
    })}</div>
    {!renderCase && <p><a className="text-link" href={worker ? "/demo/trabajador?seccion=vehiculo&trabajador=" + worker : "/demo/oficina?seccion=flota"}>Repostajes y mantenimiento <ArrowRight size={16} /></a></p>}
  </section>
}

export function Direction() {
  const [section, setSection] = useSection('pendientes', ['pendientes', 'mapa', 'flota', 'historico', 'ajustes'])
  return <main className="shell workspace direction-workspace"><div className="view-title"><div><h1>Dirección</h1><p>Revisa lo pendiente y abre el aviso para resolverlo.</p></div></div>
    <SectionNav label="Secciones de dirección" value={section} change={setSection} items={[{id:'pendientes',label:'Pendientes'},{id:'mapa',label:'Mapa'},{id:'flota',label:'Flota'},{id:'historico',label:'Histórico'},{id:'ajustes',label:'Ajustes'}]} />
    <div className="task-pane" hidden={section !== 'pendientes'}><TaskDashboard /></div>
    <div className="task-pane" hidden={section !== 'mapa'}><LiveMap /></div>
    <div className="task-pane" hidden={section !== 'flota'}><FleetPanel /></div>
    <div className="task-pane" hidden={section !== 'ajustes'}><GuardSummary /></div>
    <div className="task-pane" hidden={section !== 'historico'}><DirectionHistory /></div>
  </main>
}
export function GuardSummary() {
  const workspace = useDemo()
  return <section className="panel side-panel direction-summary"><h2>Resumen de guardias</h2>
      <p>Envío simulado fuera del turno nocturno · {time(workspace.guard.summaryAt)}.</p>
      <label>Horario de envío<input aria-label="Horario de envío del resumen" type="time" value={time(workspace.guard.summaryAt)} onChange={event => {
        const [h, m] = event.target.value.split(':').map(Number)
        dispatch({ type: 'summaryTime', minute: h * 60 + m })
      }} /></label>
      <p className="muted">Selecciona una hora fuera del turno de guardia.</p>
      {workspace.cases.guard.report && <p>{workspace.cases.guard.summarySentAt ? 'WhatsApp enviado · ' + dateTime(workspace.cases.guard.summarySentAt) : 'Envío programado · ' + dateTime(workspace.cases.guard.summaryDueAt)}</p>}
      <Report state={workspace.cases.guard} />
    </section>
}

export function DirectionHistory({ onSelect }: { onSelect?: (type: NoticeType) => void }) {
  const cases = Object.values(useDemo().cases)
  return <section className="panel side-panel"><details className="secondary-details"><summary>Estadísticas</summary><OperationsOverview /></details><h2>Histórico de intervenciones y partes</h2>
      <table className="operations-table"><caption className="sr-only">Estado de avisos, asignaciones y partes</caption><thead><tr><th scope="col">Aviso</th><th scope="col">Estado</th><th scope="col">Trabajador</th><th scope="col"><span className="sr-only">Acciones</span></th></tr></thead><tbody>
        {cases.map(state => <Fragment key={state.type}><tr><th scope="row"><span>{notices[state.type].id}</span><strong>{notices[state.type].title}</strong></th><td data-label="Estado">{labels[state.phase]}</td><td data-label="Trabajador">{state.appointment ? workerName(state.appointment.worker) : state.reservedBy ? workerName(state.reservedBy) + ' · Reserva pendiente de cita' : 'Asignación pendiente'}</td><td>{onSelect ? <button className="text-link" onClick={() => onSelect(state.type)} aria-label={'Abrir aviso ' + notices[state.type].id}>Abrir aviso <ArrowRight size={15} /></button> : <a className="text-link" href={'/demo/oficina?aviso=' + state.type} onClick={() => dispatch({ type: 'select', notice: state.type })} aria-label={'Abrir aviso ' + notices[state.type].id}>Abrir aviso <ArrowRight size={15} /></a>}</td></tr>{state.report && <tr className="operations-report-row"><td colSpan={4}><Report state={state} /></td></tr>}</Fragment>)}
      </tbody></table>
    </section>
}

export function OperationsOverview({ compact = false }: { compact?: boolean }) {
  const workspace = useDemo()
  const cases = Object.values(workspace.cases)
  const items = compact ? [
    {label:'Nuevos avisos', count:cases.filter(state => state.phase === 'incoming').length, list:'new'},
    {label:'Citas por aprobar', count:cases.filter(state => state.phase === 'review').length, list:'review'},
    {label:'Trabajos activos', count:cases.filter(isActiveWork).length, list:'active'},
  ] : [{label:'Avisos',count:cases.length,list:'all'},{label:'Pendientes de aprobación',count:cases.filter(state => state.phase === 'review').length,list:'review'},{label:'Intervenciones cerradas',count:cases.filter(state => state.phase === 'finished').length,list:'all'}]
  return <dl className={'operations-overview' + (compact ? ' compact' : '')} aria-label="Resumen operativo">{items.map(item => <div key={item.label}><dt>{compact ? <a href={'/demo/oficina?lista=' + item.list}>{item.label} <ArrowRight size={16} /></a> : item.label}</dt><dd>{item.count}</dd></div>)}</dl>
}
