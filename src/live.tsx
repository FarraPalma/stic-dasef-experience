import { contextualHref, noticeKey } from './navigation'
import { Fragment, Suspense, lazy, useState } from 'react'
import { FleetPanel, FleetMapLabel } from './fleet'
import { ArrowRight, MapPin, Truck } from 'lucide-react'
import { duringGuard, labels, virtualClock } from './demo'
import { activeAssignee, approach, availability, distance, canClaim, canSeeJob, workerPosition, workerStatus } from './field'
import { calendar, simTime } from './planning'
import { days, simulatedWeek, notices, noticeTypes, workerName, workers, time, type NoticeType, type Point, type WorkerId } from './scenarios'
import { caseAction, dispatch, useClock, useDemo } from './store'
import { dateTime } from './timing'
import { Report } from './reports'
import { useVisualTime } from './useVisualTime'
import type { CityFrame, CityLine } from './cinematic-city'
import { CityMap, cityMessage, cityHeight, cityWidth, cityRoute, connection, project, routePosition, streetRoute } from './city-map'
import { TaskDashboard, SectionNav, useSection, taskGroups } from './tasks'

export const CinematicCity = lazy(() => import('./cinematic-city').then(module => ({ default: module.CinematicCity })))

export function RoutePreview({ from, to, closeup = false }: { from: Point; to: Point; closeup?: boolean }) {
  const route = cityRoute(from, to)
  const points = [...route, from, to].map(project)
  const xs = points.map(point => point[0]), ys = points.map(point => point[1])
  const width = Math.max(160, Math.max(...xs) - Math.min(...xs) + 32, (Math.max(...ys) - Math.min(...ys) + 32) * 2.8)
  const height = width / 2.8
  const viewBox = closeup ? [(Math.min(...xs) + Math.max(...xs) - width) / 2, (Math.min(...ys) + Math.max(...ys) - height) / 2, width, height].join(' ') : `0 0 ${cityWidth} ${cityHeight}`
  const [x, y] = project(from), [endX, endY] = project(to)
  return <svg viewBox={viewBox} className="route-preview" role="img" aria-label={route.length ? 'Ubicación y recorrido simulado' : distance(from, to) ? 'Trayecto no disponible' : 'Ya está en la ubicación'}>
    <CityMap />
    {route.length > 0 && <><path d={streetRoute(route)} stroke="#102638" strokeWidth="8" fill="none" /><path d={streetRoute(route)} stroke="#a7ebd8" strokeWidth="5" fill="none" /></>}
    {route.length > 0 && <circle cx={x} cy={y} r="7" fill="#102638" />}
    <circle cx={endX} cy={endY} r="8" fill="#c74a50" stroke="white" strokeWidth="3" />
  </svg>
}

export function LiveMap({ worker, cinematic = false, direction = false }: { worker?: WorkerId; cinematic?: boolean; direction?: boolean }) {
  const workspace = useDemo()
  const now = useClock()
  const [paused, setPaused] = useState(false)
  const visualNow = useVisualTime(workspace, now, paused)
  const query = new URLSearchParams(location.search)
  function filter(key: string, allowed: string[], fallback = 'all') {
    const value = worker ? null : query.get(key)
    return value && allowed.includes(value) ? value : fallback
  }
  const [selected, setSelected] = useState<NoticeType>(() => noticeKey(query.get('aviso')) ?? workspace.active)
  const [type, setType] = useState(() => filter('tipo', Object.keys(noticeTypes)))
  const [status, setStatus] = useState(() => filter('estado', Object.keys(labels)))
  const [priority, setPriority] = useState(() => filter('prioridad', ['priority', 'planned']))
  const [person, setPerson] = useState(() => filter('persona', workers.map(person => person.id)))
  const [routeDay, setRouteDay] = useState(() => filter('dia', ['0', '1', '2'], '0'))
  function change(key: string, value: string, update: (value: string) => void) {
    update(value)
    if (worker) return
    const url = new URL(location.href)
    if (value === 'all') url.searchParams.delete(key)
    else url.searchParams.set(key, value)
    history.pushState(null, '', url)
  }
  const visible = Object.values(workspace.cases).filter(state =>
    (!worker || canSeeJob(state, worker) || canClaim(workspace, state, worker, now)) &&
    (type === 'all' || state.type === type) && (status === 'all' || state.phase === status) &&
    (priority === 'all' || (priority === 'priority' ? ['urgent', 'guard'].includes(state.type) : !['urgent', 'guard'].includes(state.type))) &&
    (person === 'all' || (state.appointment?.worker ?? state.reservedBy ?? state.guardWorker) === person))
  const state = visible.find(item => item.type === selected) ?? visible[0]
  const fleet = workers.filter(item => (!worker || worker === item.id) && (person === 'all' || item.id === person))
  const ranking = state && !state.closedAt && !['finished', 'rejected'].includes(state.phase) ? fleet.map(item => ({ ...item, ...approach(workspace, state, item.id, now), available: availability(workspace, state, item.id, now) }))
    .sort((a, b) => Number(b.available) - Number(a.available) || a.eta - b.eta) : []
  const agenda = calendar(workspace)
  const destination = state ? notices[state.type].location : undefined
  const assigned = state && activeAssignee(state)
  const office: Point = [3, 5]
  const activeTrips = new Map(Object.values(workspace.cases).filter(item => item.phase === 'travelling' && item.appointment && item.departurePoint && item.departedAt !== undefined).map(item => [item.appointment!.worker, item]))
  function mapPosition(id: WorkerId) {
    const trip = activeTrips.get(id)
    if (!trip) return workerPosition(workspace, id, visualNow)
    const route = cityRoute(trip.departurePoint!, notices[trip.type].location)
    const progress = Math.min(.95, Math.max(0, visualNow - trip.departedAt!) / 35_000)
    return routePosition(route, progress) ?? trip.departurePoint!
  }
  function agendaRoute(points: Point[]) {
    return points.slice(1).flatMap((point, index) => cityRoute(points[index], point))
  }
  function markerPosition(point: Point) {
    const [x, y] = project(point)
    return { left: x / cityWidth * 100 + '%', top: y / cityHeight * 100 + '%' }
  }
  function select(notice: NoticeType) {
    setSelected(notice)
    dispatch({ type: 'select', notice })
    if (!worker) {
      const url = new URL(location.href)
      url.searchParams.set('aviso', notice)
      url.searchParams.delete('solicitud')
      history.pushState(null, '', url)
    }
  }
  function mapLink(path: string) {
    const url = new URL(path, location.origin)
    for (const [key, value] of Object.entries({ tipo: type, estado: status, prioridad: priority, persona: person, dia: routeDay, aviso: state?.type })) {
      if (value && value !== 'all') url.searchParams.set(key, value)
    }
    return contextualHref(url.pathname + url.search)
  }
  const picker = state && <label>Aviso seleccionado<select value={state.type} onChange={event => select(event.target.value as NoticeType)}>{visible.map(item => <option key={item.type} value={item.type}>{notices[item.type].id} · {notices[item.type].title}</option>)}</select></label>
  const map = <>
      <svg viewBox={`0 0 ${cityWidth} ${cityHeight}`} preserveAspectRatio="none" aria-hidden="true">
        <CityMap />
        {fleet.map((item, i) => {
          const planned = agenda.filter(stop => stop.worker === item.id && stop.day === Number(routeDay))
          return <path key={item.id} d={streetRoute(agendaRoute([item.base, ...planned.map(stop => stop.location)]))} fill="none" stroke={i ? '#6d5392' : '#0d8078'} strokeWidth="2" strokeDasharray="5 6" opacity=".55" />
        })}
        {state && destination && ranking.filter(item => !assigned || item.id === assigned).map(item => {
          const from = assigned && state.departurePoint ? state.departurePoint : workerPosition(workspace, item.id, visualNow)
          const route = assigned && state.departedAt !== undefined
          return <path key={item.id} d={route ? streetRoute(cityRoute(from, destination)) : connection(from, destination)}
            className={route ? 'city-route' : 'city-arc'} stroke={route || item.available || assigned ? '#0d8078' : '#735e47'} opacity={route || item.available || assigned ? 1 : .55} fill="none" />
        })}
        {!worker && state && destination && state.messages.length > 0 && <path key={state.type + ':' + state.messages.length}
          d={connection(office, destination)} pathLength="1" className="city-message" fill="none" />}
      </svg>
      {!worker && <span className="city-office" style={markerPosition(office)}>Oficina</span>}
      <div className="city-legend"><span>Disponible</span><span>Ocupado</span><span>Aviso</span></div>
      {visible.map(item => {
        const pos = notices[item.type].location
        return <button key={item.type} className={'map-pin notice-' + item.type + (state?.type === item.type ? ' selected' : '')}
          style={markerPosition(pos)}
          aria-pressed={state?.type === item.type} title={notices[item.type].id + ' · ' + notices[item.type].title} aria-label={'Seleccionar ' + notices[item.type].id} onClick={() => select(item.type)}><MapPin size={20} /><span>{notices[item.type].id}</span></button>
      })}
      {fleet.map(item => {
        const pos = mapPosition(item.id)
        const jobStatus = workerStatus(workspace, item.id, now)
        return <div key={item.id} className={'map-van ' + (jobStatus === 'available' ? 'van-free' : 'van-busy')} role="img" aria-label={item.name + ' · ' + (jobStatus === 'available' ? 'Disponible' : jobStatus === 'busy' ? 'Agenda ocupada' : labels[jobStatus])} style={markerPosition(pos)}>
          <Truck size={17} /><span>{item.initials}</span>
        </div>
      })}
  </>

  const frame: CityFrame = { paused, shot: state?.phase === 'finished' ? 'close' :
    state?.phase === 'travelling' ? 'route' :
    state && ['arrived', 'working', 'pendingClose'].includes(state.phase) ? 'site' :
    assigned ? 'assignment' : 'alert', focus: state?.report ? office : destination, markers: [], lines: [] }
  if (cinematic) {
    frame.markers = [
      { id: 'office', point: office, color: '#102638', label: state?.type === 'guard' && state.report ? 'Dirección' : 'Oficina' },
      ...fleet.map(item => {
        const free = workerStatus(workspace, item.id, now) === 'available'
        return { id: item.id, point: mapPosition(item.id), color: free ? '#129654' : '#e98720', label: item.name + (free ? ' · Libre' : ' · Ocupado') }
      }),
      ...(state && destination ? [{ id: state.type, point: destination, color: state.phase === 'finished' ? '#129654' : '#d33449',
        label: notices[state.type].id + ' · ' + labels[state.phase], selected: true }] : []),
    ]
    const routes: CityLine[] = fleet.flatMap(item => {
      const current = item.base
      const stops = agenda.filter(stop => stop.worker === item.id && stop.day === Number(routeDay))
      const points = agendaRoute([current, ...stops.map(stop => stop.location)])
      return points.length > 1 ? [{ id: 'agenda-' + item.id, points, color: '#93aaa0' }] : []
    })
    if (state && destination) {
      for (const item of ranking.filter(item => !assigned || item.id === assigned)) {
        const origin = state.departurePoint ?? workerPosition(workspace, item.id, visualNow)
        const moving = state.departedAt !== undefined && assigned === item.id
        const length = distance(origin, destination)
        if (length === 0) continue
        const points: Point[] = moving ? cityRoute(origin, destination) : [origin, destination]
        routes.push({ id: moving ? 'active-route' : item.id, points,
          color: moving ? '#a7ebd8' : item.available || assigned ? '#16866e' : '#a39174', arc: !moving })
        if (moving && state.phase === 'travelling') {
          frame.drive = { id: item.id, points, progress: Math.min(.95, Math.max(0, visualNow - state.departedAt!) / 35_000) }
        }
      }
      const message = state.messages.at(-1)
      const actor = message?.to ?? assigned
      frame.message = cityMessage(state, message, actor ? workerPosition(workspace, actor, visualNow) : destination, state.messages.length)
    }
    frame.lines = routes
    frame.night = state?.type === 'guard'
    frame.featured = assigned
  }

  return <section id="mapa-operativo" className="panel side-panel live-panel city-panel" aria-label="DASEF Live">
    <div className="panel-heading"><MapPin /><div><h2>DASEF Live</h2><p>{simulatedWeek} · Hora simulada {state ? virtualClock(simTime(state, now)) : '—'}</p><p>Última sincronización local {dateTime(now)}</p></div></div>
    <button className="btn btn-light map-pause" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? 'Reanudar movimiento' : 'Pausar movimiento'}</button>
    <details className="map-filters" data-paused={paused}><summary>Filtrar el mapa</summary><div className="inbox-filters">
      <label>Tipo<select aria-label="Tipo en mapa" value={type} onChange={event => change('tipo', event.target.value, setType)}><option value="all">Todos</option>{Object.entries(noticeTypes).map(([id, name]) => <option value={id} key={id}>{name}</option>)}</select></label>
      <label>Prioridad<select value={priority} onChange={event => change('prioridad', event.target.value, setPriority)}><option value="all">Todas</option><option value="priority">Urgente / Guardia</option><option value="planned">Programada</option></select></label>
      <label>Estado<select value={status} onChange={event => change('estado', event.target.value, setStatus)}><option value="all">Todos</option>{Object.entries(labels).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
      <label>Día del recorrido<select value={routeDay} onChange={event => change('dia', event.target.value, setRouteDay)}>{days.map((day, i) => <option key={day.short} value={i}>{day.label}</option>)}</select></label>
      {!worker && <label>Trabajador<select value={person} onChange={event => change('persona', event.target.value, setPerson)}><option value="all">Toda la flota</option>{workers.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}
    </div>
    </details>
    <div className="live-grid">
      <div className="city-map-column">
        <div className={cinematic ? "operational-map operational-map-3d" : "operational-map"} role="group" aria-label="Mapa operativo interactivo" data-paused={paused}>
          {cinematic ? <Suspense fallback={<div className="cinematic-loading">{map}</div>}>
            <CinematicCity frame={frame} fallback={map} />
          </Suspense> : map}
          {cinematic && <div className="city-legend"><span>Disponible</span><span>Ocupado</span><span>Aviso</span></div>}
        </div>
      </div>
    <div className="map-selection">{state ? <>
      {picker}
      <p>{notices[state.type].address} · {labels[state.phase]}</p>
      {direction && <p>{state.arrivedAt ? 'Llegada registrada' : 'Pendiente de llegada'} · {state.report ? 'Parte disponible' : 'Parte pendiente'}</p>}
      {ranking.length > 0 && <details className="city-candidates" open><summary>Disponibilidad y trayectos</summary>
      {ranking.map((item, i) => <article className="map-worker" key={item.id}><strong>{item.name}{i === 0 && item.available && ' · Recomendado'}</strong>
        <p>{item.role} · {item.km} km · Trayecto {item.eta} min</p><p>{item.available ? 'Compatible con disponibilidad' : 'Sin disponibilidad o permiso para este aviso'}</p>
        {worker && canClaim(workspace, state, item.id, now) && <button className="btn btn-primary"
          onClick={() => caseAction(state.type, { type: 'claim', actor: item.id })}>Coger siniestro</button>}
        {!worker && state.type !== 'guard' && state.phase === 'incoming' && item.available && <button className={'btn ' + (i === 0 ? 'btn-primary' : 'btn-light')}
          onClick={() => caseAction(state.type, { type: 'accept', worker: item.id })}>{state.type === 'urgent' ? 'Preparar asignación' : 'Preparar cita con este técnico'}</button>}
      </article>)}
      </details>}{!worker && <Report state={state} />}<a className="btn btn-light" href={contextualHref(worker ? '/demo/trabajador?aviso=' + state.type + '&trabajador=' + worker : '/demo/oficina?aviso=' + state.type)} onClick={() => dispatch({ type: 'select', notice: state.type })}>{worker ? 'Abrir intervención' : 'Abrir expediente en oficina'} <ArrowRight size={16} /></a>
    </> : <p>No hay avisos con estos filtros.</p>}</div></div>
    <div className="map-fleet" aria-label="Estado de la flota">{fleet.map(person => {
      const status = workerStatus(workspace, person.id, now)
      return <span key={person.id}><strong>{person.initials}</strong>{person.name}<small><FleetMapLabel worker={person.id} /> · {status === 'available' ? 'Disponible' : status === 'busy' ? 'Agenda ocupada' : labels[status]}</small></span>
    })}</div>
    {!worker && <nav className="map-related actions" aria-label="Mapas de la operación">
      <a className="text-link" href={mapLink('/demo/oficina?seccion=mapa')}>Mapa de oficina</a><a className="text-link" href={mapLink('/demo/direccion?seccion=mapa')}>Mapa de dirección</a><a className="text-link" href={mapLink('/live')}>Mapa general</a>
    </nav>}
    <p><a className="text-link" href={worker ? "/demo/trabajador?seccion=vehiculo&trabajador=" + worker : "/demo/oficina?seccion=flota"}>Repostajes y mantenimiento <ArrowRight size={16} /></a></p>
  </section>
}

export function LivePage() {
  const [cinematic, setCinematic] = useState(true)
  return <main className="shell workspace">
    <div className="view-title"><div><h1>Mapa operativo</h1><p>Consulta la flota, compara recorridos y asigna los avisos.</p></div>
      <button className="btn btn-light" aria-pressed={cinematic} onClick={() => setCinematic(!cinematic)}>Vista 3D</button>
    </div>
    <LiveMap cinematic={cinematic} />
  </main>
}

export function Direction() {
  const [section, setSection] = useSection('pendientes', ['pendientes', 'mapa', 'flota', 'historico', 'ajustes'])
  return <main className="shell workspace direction-workspace"><div className="view-title"><div><h1>Dirección</h1><p>Revisa lo pendiente y abre el aviso para resolverlo.</p></div></div>
    <SectionNav label="Secciones de dirección" value={section} change={setSection} items={[{id:'pendientes',label:'Pendientes'},{id:'mapa',label:'Mapa'},{id:'flota',label:'Flota'},{id:'historico',label:'Histórico'},{id:'ajustes',label:'Ajustes'}]} />
    <div className="task-pane" hidden={section !== 'pendientes'}><TaskDashboard /></div>
    {section === 'mapa' && <LiveMap direction />}
    <div className="task-pane" hidden={section !== 'flota'}><FleetPanel /></div>
    <div className="task-pane" hidden={section !== 'ajustes'}><GuardSummary /></div>
    <div className="task-pane" hidden={section !== 'historico'}><DirectionHistory /></div>
  </main>
}
export function GuardSummary() {
  const workspace = useDemo()
  const [outsideRequired, setOutsideRequired] = useState(false)
  return <section className="panel side-panel direction-summary"><h2>Resumen de guardias</h2>
      <p>Envío simulado fuera del turno nocturno · {time(workspace.guard.summaryAt)}.</p>
      <label>Horario de envío<input aria-label="Horario de envío del resumen" aria-describedby="guard-summary-help" type="time" value={time(workspace.guard.summaryAt)} onChange={event => {
        if (!event.target.value) return
        const [h, m] = event.target.value.split(':').map(Number)
        const minute = h * 60 + m
        const inside = duringGuard(minute, workspace.guard)
        setOutsideRequired(inside)
        if (!inside) dispatch({ type: 'summaryTime', minute })
      }} /></label>
      <p id="guard-summary-help" role="status" className={outsideRequired ? 'error' : 'muted'}>{outsideRequired
        ? 'Elige una hora fuera del turno.' : 'Selecciona una hora fuera del turno de guardia.'}</p>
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
  const now = useClock()
  const { groups, cases, guardWaiting } = taskGroups(workspace, now)
  const items = compact ? groups.slice(0, 3).map(item => ({ ...item, list: item.id }))
    : [{label:'Avisos',count:cases.length,list:'all'},{label:'Por aprobar',count:groups[1].count,list:'review'},{label:'Intervenciones cerradas',count:cases.filter(state => state.phase === 'finished').length,list:'all'}]
  return <dl className={'operations-overview' + (compact ? ' compact' : '')} aria-label="Resumen operativo">{items.map(item => <div key={item.label}><dt>{compact ? <a href={contextualHref('/demo/oficina?lista=' + item.list)}>{item.label} <ArrowRight size={16} /></a> : item.label}</dt><dd>{item.count}</dd></div>)}{compact && <div className="overview-guard"><dt>Guardias en espera</dt><dd>{guardWaiting}</dd></div>}</dl>
}
