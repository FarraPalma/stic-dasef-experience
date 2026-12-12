import { useState } from 'react'
import { ArrowRight, MapPin, Truck } from 'lucide-react'
import { labels } from './demo'
import { approach, availability, canClaim, canSeeJob, workerPosition, workerStatus } from './field'
import { calendar } from './planning'
import { days, notices, noticeTypes, workerName, workers, time, type NoticeType, type Point, type WorkerId } from './scenarios'
import { caseAction, dispatch, useClock, useDemo } from './store'
import { dateTime } from './timing'
import { Report } from './reports'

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

export function LiveMap({ worker }: { worker?: WorkerId }) {
  const workspace = useDemo()
  const now = useClock()
  const [selected, setSelected] = useState<NoticeType>(() => {
    const query = new URLSearchParams(location.search).get('aviso')
    return query && query in notices ? query as NoticeType : workspace.active
  })
  const [type, setType] = useState('all')
  const [status, setStatus] = useState('all')
  const [priority, setPriority] = useState('all')
  const [person, setPerson] = useState('all')
  const [routeDay, setRouteDay] = useState('0')
  const visible = Object.values(workspace.cases).filter(state =>
    (!worker || canSeeJob(state, worker) || canClaim(workspace, state, worker, now)) &&
    (type === 'all' || state.type === type) && (status === 'all' || state.phase === status) &&
    (priority === 'all' || (priority === 'priority' ? ['urgent', 'guard'].includes(state.type) : !['urgent', 'guard'].includes(state.type))) &&
    (person === 'all' || (state.appointment?.worker ?? state.reservedBy ?? state.guardWorker) === person))
  const state = visible.find(item => item.type === selected) ?? visible[0]
  const fleet = workers.filter(item => (!worker || worker === item.id) && (person === 'all' || item.id === person))
  const ranking = state ? fleet.map(item => ({ ...item, ...approach(workspace, state, item.id, now), available: availability(workspace, state, item.id, now) }))
    .sort((a, b) => Number(b.available) - Number(a.available) || a.eta - b.eta) : []
  const agenda = calendar(workspace)
  function select(notice: NoticeType) { setSelected(notice); dispatch({ type: 'select', notice }) }
  return <section id="mapa-operativo" className="panel side-panel live-panel" aria-label="DASEF Live">
    <div className="panel-heading"><MapPin /><div><h2>DASEF Live</h2><p>Flota y recorridos simulados · Última actualización {dateTime(now)}</p></div></div>
    <div className="inbox-filters">
      <label>Tipo<select aria-label="Tipo en mapa" value={type} onChange={event => setType(event.target.value)}><option value="all">Todos</option>{Object.entries(noticeTypes).map(([id, name]) => <option value={id} key={id}>{name}</option>)}</select></label>
      <label>Prioridad<select value={priority} onChange={event => setPriority(event.target.value)}><option value="all">Todas</option><option value="priority">Urgente / Guardia</option><option value="planned">Programada</option></select></label>
      <label>Estado<select value={status} onChange={event => setStatus(event.target.value)}><option value="all">Todos</option>{Object.entries(labels).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
      <label>Día del recorrido<select value={routeDay} onChange={event => setRouteDay(event.target.value)}>{days.map((day, i) => <option key={day.short} value={i}>{day.label}</option>)}</select></label>
      {!worker && <label>Trabajador<select value={person} onChange={event => setPerson(event.target.value)}><option value="all">Toda la flota</option>{workers.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}
    </div>
    <div className="live-grid"><div className="operational-map" role="group" aria-label="Mapa operativo interactivo">
      <svg viewBox="0 0 640 520" aria-hidden="true">
        <rect width="640" height="520" fill="#e6efea" />
        <path d="M470 0Q420 170 480 270T475 520H640V0Z" fill="#c7e4e6" />
        {Array.from({ length: 10 }, (_, i) => <g key={i} stroke="#fff" strokeWidth="8"><path d={'M' + (35 + i * 66) + ' 0V520'} /><path d={'M0 ' + (475 - i * 53) + 'H640'} /></g>)}
        <g fill="#c7ddce"><rect x="110" y="115" width="48" height="38" rx="8" /><rect x="240" y="330" width="48" height="38" rx="8" /></g>
        {fleet.map((item, i) => {
          const pos = workerPosition(workspace, item.id, now)
          const planned = agenda.filter(stop => stop.worker === item.id && stop.day === Number(routeDay))
          const points = [pos, ...planned.map(stop => stop.location)]
          const path = points.map((point, index) => index ? `H${px(point[0])} V${py(point[1])}` : `M${px(point[0])},${py(point[1])}`).join(' ')
          return <path key={item.id} d={path} fill="none" stroke={i ? '#6d5392' : '#0d8078'} strokeWidth="3" strokeDasharray="7 6" opacity=".65" />
        })}
        {state && ranking.map((item, i) => <path key={item.id} d={`M${px(item.from[0])},${py(item.from[1])} H${px(notices[state.type].location[0])} V${py(notices[state.type].location[1])}`} stroke={i ? '#6d5392' : '#0d8078'} strokeWidth={i ? '3' : '5'} opacity=".8" fill="none" />)}
      </svg>
      <span className="map-area map-patraix">Patraix</span><span className="map-area map-russafa">Russafa</span><span className="map-area map-cabanyal">Cabanyal</span>
      {visible.map(item => {
        const pos = notices[item.type].location
        return <button key={item.type} className={'map-pin notice-' + item.type + (state?.type === item.type ? ' selected' : '')}
          style={{ left: px(pos[0]) / 640 * 100 + '%', top: py(pos[1]) / 520 * 100 + '%' }}
          aria-label={'Seleccionar ' + notices[item.type].id} onClick={() => select(item.type)}><MapPin size={20} /><span>{notices[item.type].id}</span></button>
      })}
      {fleet.map(item => {
        const pos = workerPosition(workspace, item.id, now)
        const jobStatus = workerStatus(workspace, item.id, now)
        return <div key={item.id} className="map-van" style={{ left: px(pos[0]) / 640 * 100 + '%', top: py(pos[1]) / 520 * 100 + '%' }}>
          <Truck size={20} /><span>{item.initials} · {jobStatus === 'available' ? 'Disponible' : jobStatus === 'busy' ? 'Agenda ocupada' : labels[jobStatus]}</span>
        </div>
      })}
    </div>
    <div className="map-selection">{state ? <>
      <label>Aviso seleccionado<select value={state.type} onChange={event => select(event.target.value as NoticeType)}>{visible.map(item => <option key={item.type} value={item.type}>{notices[item.type].id} · {notices[item.type].title}</option>)}</select></label>
      <p>{notices[state.type].address} · {labels[state.phase]}</p>
      {ranking.map((item, i) => <article className="map-worker" key={item.id}><strong>{item.name}{i === 0 && item.available && ' · Recomendado'}</strong>
        <p>{item.role} · {item.km} km · Trayecto {item.eta} min</p><p>{item.available ? 'Compatible con disponibilidad' : 'Sin disponibilidad o permiso para este aviso'}</p>
        {canClaim(workspace, state, item.id, now) && <button className="btn btn-primary" onClick={() => caseAction(state.type, { type: 'claim', actor: item.id })}>{worker ? 'Coger siniestro' : 'Asignar trabajador'}</button>}
        {!worker && ['diy', 'direct'].includes(state.type) && state.phase === 'incoming' && item.available && <button className="btn btn-light" onClick={() => { caseAction(state.type, { type: 'worker', worker: item.id }); caseAction(state.type, { type: 'accept' }) }}>Preparar cita con este técnico</button>}
      </article>)}
      <a className="btn btn-light" href={worker ? '/demo/trabajador?aviso=' + state.type : '/demo/oficina'} onClick={() => dispatch({ type: 'select', notice: state.type })}>Abrir intervención <ArrowRight size={16} /></a>
    </> : <p>No hay avisos con estos filtros.</p>}</div></div>
  </section>
}

export function Direction() {
  const workspace = useDemo()
  const cases = Object.values(workspace.cases)
  return <main className="shell workspace"><div className="view-title"><div><h1>Panel de dirección</h1><p>{cases.length} avisos · {cases.filter(state => state.phase === 'finished').length} cerrados · {cases.filter(state => state.phase === 'review').length} propuestas pendientes</p></div></div>
    <LiveMap />
    <section className="panel side-panel direction-summary"><h2>Resumen de guardias</h2>
      <p>Envío simulado fuera del turno nocturno · {time(workspace.guard.summaryAt)}.</p>
      <label>Horario de envío<input aria-label="Horario de envío del resumen" type="time" value={time(workspace.guard.summaryAt)} onChange={event => {
        const [h, m] = event.target.value.split(':').map(Number)
        dispatch({ type: 'summaryTime', minute: h * 60 + m })
      }} /></label>
      <p className="muted">Selecciona una hora fuera del turno de guardia.</p>
      {workspace.cases.guard.report && <p>{workspace.cases.guard.summarySentAt ? 'WhatsApp enviado · ' + dateTime(workspace.cases.guard.summarySentAt) : 'Envío programado · ' + dateTime(workspace.cases.guard.summaryDueAt)}</p>}
      <Report state={workspace.cases.guard} />
    </section>
    <section className="panel side-panel"><h2>Histórico de intervenciones y partes</h2>{cases.map(state => <div key={state.type} className="notice-history"><h3>{notices[state.type].id} · {notices[state.type].title}</h3>
      <p>{labels[state.phase]} · {state.appointment ? workerName(state.appointment.worker) : state.reservedBy ? workerName(state.reservedBy) + ' · Reserva pendiente de cita' : 'Asignación pendiente'}</p>
      <Report state={state} />
    </div>)}</section>
  </main>
}
export function LivePage() { return <main className="shell workspace"><div className="view-title"><div><h1>Mapa operativo</h1><p>Consulta la flota, compara recorridos y asigna los avisos.</p></div><a className="btn btn-light" href="/demo/oficina">Ir a oficina <ArrowRight size={17} /></a></div><LiveMap /></main> }
