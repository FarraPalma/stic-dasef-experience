import { useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react'
import { ArrowLeft, ArrowRight, Fuel, Truck } from 'lucide-react'
import { workers, workerName, type WorkerId } from './scenarios'
import { consumption, fuelCost, lastFuel, localDateTime, maintenance, serviceNames, vehicleAlerts, vehicleKm, vehicleReadings, type Fleet, type FleetAction, type ServiceKind, type Vehicle } from './fleet-model'
import { saveFleet, useFleet } from './fleet-store'
import './fleet.css'

const n = (value: number, decimals = 0) => value.toLocaleString('es-ES', { maximumFractionDigits: decimals, minimumFractionDigits: decimals })
const money = (value: number) => value.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })
const date = (value?: string) => value ? value.slice(0, 10).split('-').reverse().join('/') + (value.length > 10 ? ' · ' + value.slice(11, 16) : '') : 'Sin registrar'
const today = () => localDateTime().slice(0, 10)
const actorName = (id: WorkerId | 'oficina') => id === 'oficina' ? 'Oficina / dirección' : workerName(id)
function Field({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) { return <label>{label}<input {...props} /></label> }
function Alerts({ fleet, vehicle }: { fleet: Fleet; vehicle: Vehicle }) {
  const alerts = vehicleAlerts(fleet, vehicle, today())
  return <div className="vehicle-alerts" aria-label="Avisos del vehículo">{alerts.length ? alerts.map(item => <p key={item.label} className={'vehicle-alert ' + item.severity}><strong>{item.label}</strong><span>{item.text}</span></p>) : <p className="vehicle-alert ok"><strong>Mantenimiento al día</strong><span>Según el kilometraje y las fechas registrados.</span></p>}</div>
}
function MaintenanceSummary({ fleet, vehicle }: { fleet: Fleet; vehicle: Vehicle }) {
  return <div className="maintenance-summary">{(['revision', 'aceite'] as const).map(kind => {
    const item = maintenance(fleet, vehicle, kind)
    return <div key={kind}><h3>{serviceNames[kind]}</h3><strong>{item.due === undefined ? 'Falta el último registro' : 'A los ' + n(item.due) + ' km'}</strong><p>{item.remaining === undefined ? 'Registra la última intervención de taller para calcular el próximo aviso.' : item.remaining > 0 ? 'Quedan ' + n(item.remaining) + ' km' : 'Mantenimiento pendiente'}</p><small>Intervalo: {n(item.interval)} km{item.last && <> · Última: {date(item.last.at)} a los {n(item.last.km)} km</>}</small></div>
  })}</div>
}
function exportFleet(fleet: Fleet, id?: string) {
  const rows: (string | number)[][] = [['Matrícula', 'Modelo', 'Trabajador', 'Tipo', 'Fecha', 'Kilómetros', 'Litros', 'Precio EUR/l', 'Importe EUR', 'Gasolinera o taller', 'Depósito lleno', 'Descripción', 'Registrado por']]
  for (const v of fleet.vehicles.filter(item => !id || item.id === id)) {
    rows.push([v.plate, v.model, v.worker ? workerName(v.worker) : '', 'Kilometraje inicial', v.baselineAt, v.baselineKm, '', '', '', '', '', v.notes, ''])
    for (const r of fleet.refuels.filter(item => item.vehicleId === v.id)) rows.push([v.plate, v.model, v.worker ? workerName(v.worker) : '', 'Repostaje', r.at, r.km, r.liters, r.price, fuelCost(r), r.station, r.full ? 'Sí' : 'No', '', actorName(r.recordedBy)])
    for (const r of fleet.services.filter(item => item.vehicleId === v.id)) rows.push([v.plate, v.model, v.worker ? workerName(v.worker) : '', serviceNames[r.kind], r.at, r.km, '', '', r.cost, r.workshop, '', r.description + (r.oilChanged ? ' · Aceite cambiado' : ''), actorName(r.recordedBy)])
  }
  const csv = '\ufeff' + rows.map(row => row.map(value => { const s = String(value); return '"' + (/^[=+@\-\t\r]/.test(s) ? "'" + s : s).replaceAll('"', '""') + '"' }).join(';')).join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a'); link.href = url; link.download = 'flota-dasef-' + today() + '.csv'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function fleetId() {
  return globalThis.crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('')
}

export function FleetPanel({ worker, embedded = false }: { worker?: WorkerId; embedded?: boolean }) {
  const fleet = useFleet()
  const [selected, setSelected] = useState('')
  const [mode, setMode] = useState<'fuel' | 'service' | 'profile' | null>(null)
  const [message, setMessage] = useState('')
  const vehicle = worker ? fleet.vehicles.find(item => item.worker === worker) : fleet.vehicles.find(item => item.id === selected)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { setMode(null); setMessage('') }, [worker])
  useEffect(() => { if (mode) heading.current?.focus() }, [mode])
  function open(v: Vehicle) { setSelected(v.id); setMode(null); setMessage(''); if (embedded) requestAnimationFrame(() => heading.current?.focus()); else window.scrollTo(0, 0) }
  function finish(text: string) { setMode(null); setMessage(text); requestAnimationFrame(() => heading.current?.focus()) }
  if (!worker && !vehicle && mode !== 'profile') {
    const attention = fleet.vehicles.filter(v => vehicleAlerts(fleet, v, today()).some(a => a.severity !== 'unknown')).length
    const refuels = fleet.refuels.reduce((sum, item) => sum + fuelCost(item), 0)
    return <section className="fleet-panel" aria-label="Control de furgonetas"><div className="fleet-heading"><div><h2>Furgonetas</h2><p>Repostajes, kilómetros y próximos mantenimientos.</p></div><button className="btn btn-primary" onClick={() => {setMode('profile');setMessage('')}}>Añadir furgoneta</button></div><p className="fleet-demo-note">Datos ficticios · Guardado en este navegador y compartido entre sus pestañas.</p><div className="fleet-totals"><span><strong>{fleet.vehicles.length}</strong> furgonetas</span><span><strong>{attention}</strong> con avisos</span><span><strong>{money(refuels)}</strong> en combustible registrado</span></div>{message && <p className="action-feedback" role="status">{message}</p>}<div className="fleet-list">{fleet.vehicles.map(v => {
      const alerts = vehicleAlerts(fleet, v, today()), urgent = alerts.some(a => a.severity === 'overdue')
      const last = lastFuel(fleet, v.id)
      return <button key={v.id} className="fleet-row" onClick={() => open(v)}><span className="vehicle-plate">{v.plate}</span><span><strong>{v.model}</strong><small>{v.worker ? workerName(v.worker) : 'Sin trabajador asignado'} · {v.status}</small></span><span><strong>{n(vehicleKm(fleet, v))} km</strong><small>Último repostaje: {last ? date(last.at) : 'Sin registrar'}</small></span><span className={'fleet-condition ' + (urgent ? 'overdue' : alerts.length ? 'soon' : 'ok')}>{urgent ? 'Mantenimiento pendiente' : alerts.length ? 'Revisar avisos' : 'Al día'}<small>{alerts.map(a => a.label).join(' · ') || 'Según registros'}</small></span><ArrowRight size={18} /></button>
    })}</div><div className="fleet-footer"><button className="text-link" onClick={() => exportFleet(fleet)}>Descargar historial de la flota (CSV)</button><a className="text-link" href="/live">Ver mapa operativo <ArrowRight size={16} /></a></div></section>
  }
  if (!vehicle && mode !== 'profile') return <section className="fleet-panel"><h2>No tienes furgoneta asignada</h2><p>Oficina puede asignártela desde Flota.</p></section>
  if (mode === 'profile' && !worker) return <section className="fleet-panel"><button className="text-link fleet-back" onClick={() => setMode(null)}><ArrowLeft size={16} /> Volver sin guardar</button><h2 ref={heading} tabIndex={-1}>{vehicle ? 'Datos de la furgoneta' : 'Añadir furgoneta'}</h2><VehicleForm key={vehicle?.id ?? 'new'} vehicle={vehicle} done={() => finish(vehicle ? 'Datos de la furgoneta guardados.' : 'Furgoneta añadida.')} /></section>
  if (!vehicle) return null
  const km = vehicleKm(fleet, vehicle), last = lastFuel(fleet, vehicle.id), average = consumption(fleet, vehicle.id)
  const fuels = fleet.refuels.filter(item => item.vehicleId === vehicle.id).sort((a, b) => b.at.localeCompare(a.at) || b.km - a.km)
  const services = fleet.services.filter(item => item.vehicleId === vehicle.id).sort((a, b) => b.at.localeCompare(a.at) || b.km - a.km)
  if (mode === 'fuel' || mode === 'service') return <section className="fleet-panel"><button className="text-link fleet-back" onClick={() => setMode(null)}><ArrowLeft size={16} /> Volver sin guardar</button><h2 ref={heading} tabIndex={-1}>{mode === 'fuel' ? 'Registrar repostaje' : 'Registrar mantenimiento o arreglo'}</h2><p className="fleet-form-context"><span className="vehicle-plate">{vehicle.plate}</span> {vehicle.model} · Última lectura: {n(km)} km</p><RecordForm key={mode + vehicle.id} kind={mode} vehicle={vehicle} worker={worker} done={() => finish(mode === 'fuel' ? 'Repostaje guardado. Kilometraje y avisos actualizados.' : 'Trabajo de taller guardado. Próximos mantenimientos actualizados.')} /></section>
  const latest = vehicleReadings(fleet, vehicle.id).at(-1)
  return <section className="fleet-panel" aria-label={worker ? 'Mi furgoneta' : 'Ficha de la furgoneta'}>
    {!worker && <button className="text-link fleet-back" onClick={() => {setSelected('');setMode(null);setMessage('')}}><ArrowLeft size={16} /> Todas las furgonetas</button>}
    <div className="fleet-heading"><div><span className="vehicle-plate">{vehicle.plate}</span><h2 ref={heading} tabIndex={-1}>{vehicle.model}</h2><p>{vehicle.worker ? workerName(vehicle.worker) : 'Sin trabajador asignado'} · {vehicle.fuel} · {vehicle.status}</p></div><div className="vehicle-odometer"><strong>{n(km)} <small>km</small></strong><span>Lectura del {date(latest && latest.at > vehicle.baselineAt ? latest.at : vehicle.baselineAt)}</span></div></div>
    <div className="fleet-actions"><button className="btn btn-primary" onClick={() => {setMode('fuel');setMessage('')}}><Fuel size={18} /> Registrar repostaje</button>{!worker && <button className="btn btn-light" onClick={() => {setMode('service');setMessage('')}}>Registrar taller</button>}</div>
    {message && <p className="action-feedback" role="status">{message}</p>}
    <Alerts fleet={fleet} vehicle={vehicle} /><MaintenanceSummary fleet={fleet} vehicle={vehicle} />
    <section className="vehicle-last-fuel"><h3>Último repostaje</h3>{last ? <><p><strong>{date(last.at)}</strong> · {last.station}</p><dl className="vehicle-facts"><div><dt>Litros</dt><dd>{n(last.liters, 2)} l</dd></div><div><dt>Precio por litro</dt><dd>{n(last.price, 3)} €/l</dd></div><div><dt>Importe</dt><dd>{money(fuelCost(last))}</dd></div><div><dt>Kilometraje</dt><dd>{n(last.km)} km</dd></div></dl></> : <p>Aún no hay repostajes registrados.</p>}</section>
    <details className="secondary-details"><summary>Gastos y consumo</summary><dl className="vehicle-facts"><div><dt>Combustible registrado</dt><dd>{money(fuels.reduce((sum, r) => sum + fuelCost(r), 0))}</dd></div><div><dt>Taller registrado</dt><dd>{money(services.reduce((sum, r) => sum + r.cost, 0))}</dd></div><div><dt>Kilómetros desde lectura inicial</dt><dd>{n(km - vehicle.baselineKm)} km</dd></div><div><dt>Consumo estimado</dt><dd>{average ? n(average.value, 1) + ' l/100 km' : 'Sin datos suficientes'}</dd></div></dl><p className="muted">{average ? 'Último tramo entre depósitos llenos: ' + date(average.from.at) + ' → ' + date(average.to.at) + ' (' + n(average.to.km - average.from.km) + ' km). Se incluyen los repostajes parciales intermedios.' : 'Se necesitan dos repostajes con depósito lleno y distinto kilometraje para estimar el consumo.'} Gastos acumulados de todos los registros disponibles.</p></details>
    <details className="secondary-details"><summary>Historial de repostajes ({fuels.length})</summary>{fuels.length ? <div className="fleet-table-wrap"><table className="fleet-table"><caption className="sr-only">Repostajes de {vehicle.plate}</caption><thead><tr><th>Fecha / lugar</th><th>Kilómetros</th><th>Litros</th><th>Precio</th><th>Importe</th></tr></thead><tbody>{fuels.map(r => <tr key={r.id}><th scope="row">{date(r.at)}<small>{r.station} · {r.full ? 'Lleno' : 'Parcial'} · {actorName(r.recordedBy)}</small></th><td data-label="Kilómetros">{n(r.km)} km</td><td data-label="Litros">{n(r.liters, 2)} l</td><td data-label="Precio">{n(r.price, 3)} €/l</td><td data-label="Importe">{money(fuelCost(r))}</td></tr>)}</tbody></table></div> : <p>Sin repostajes registrados.</p>}</details>
    <details className="secondary-details"><summary>Historial de taller ({services.length})</summary>{services.length ? <div className="fleet-service-list">{services.map(r => <article key={r.id}><div><strong>{serviceNames[r.kind]}</strong><span>{date(r.at)} · {n(r.km)} km</span></div><p>{r.description}{r.oilChanged && r.kind !== 'aceite' && ' · Incluye cambio de aceite'}</p><small>{r.workshop} · {money(r.cost)} · {actorName(r.recordedBy)}</small></article>)}</div> : <p>Sin intervenciones de taller registradas.</p>}</details>
    <details className="secondary-details"><summary>Datos del vehículo e intervalos</summary><dl className="vehicle-facts"><div><dt>Año</dt><dd>{vehicle.year}</dd></div><div><dt>Bastidor</dt><dd>{vehicle.vin || 'Sin registrar'}</dd></div><div><dt>ITV válida hasta</dt><dd>{date(vehicle.itvUntil)}</dd></div><div><dt>Seguro hasta</dt><dd>{date(vehicle.insuranceUntil)}</dd></div></dl><p>{vehicle.notes}</p><p className="muted">Intervalos configurables por vehículo. Confirmar con el fabricante o taller. Los avisos se calculan con las lecturas registradas; el mapa no añade kilómetros. El estado de taller es informativo y no cambia asignaciones de trabajos.</p>{!worker && <button className="btn btn-light" onClick={() => {setMode('profile');setMessage('')}}>Editar datos e intervalos</button>}</details>
    <div className="fleet-footer"><button className="text-link" onClick={() => exportFleet(fleet, vehicle.id)}>Descargar historial (CSV)</button></div>
  </section>
}

function RecordForm({ kind, vehicle, worker, done }: { kind: 'fuel' | 'service'; vehicle: Vehicle; worker?: WorkerId; done: () => void }) {
  const [error, setError] = useState(''), [busy, setBusy] = useState(false)
  const [liters, setLiters] = useState(''), [price, setPrice] = useState(''), [service, setService] = useState<ServiceKind>('revision')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return
    const data = new FormData(event.currentTarget)
    const common = { id: fleetId(), vehicleId: vehicle.id, at: String(data.get('at')), km: Number(data.get('km')), recordedBy: worker ?? 'oficina' as const }
    const action: FleetAction = kind === 'fuel' ? { type: 'fuel', record: { ...common, liters: Number(liters), price: Number(price), station: String(data.get('station')), full: data.has('full') } } : { type: 'service', record: { ...common, kind: service, workshop: String(data.get('workshop')), cost: Number(data.get('cost')), description: String(data.get('description')), oilChanged: service === 'aceite' || data.has('oilChanged') } }
    setBusy(true);setError('')
    try { await saveFleet(action); done() } catch (e) { setError(e instanceof Error ? e.message : 'No se ha podido guardar.'); setBusy(false) }
  }
  return <form className="fleet-form" onSubmit={submit}><div className="form-grid"><Field label="Fecha y hora" type="datetime-local" name="at" defaultValue={localDateTime()} max={localDateTime()} required /><Field label="Kilómetros del cuentakilómetros" name="km" type="number" inputMode="numeric" min={0} step={1} placeholder="Lo que marca la furgoneta" required />{kind === 'fuel' ? <><Field label="Litros repostados" name="liters" type="number" inputMode="decimal" min={0.01} max={500} step="0.01" value={liters} onChange={e => setLiters(e.target.value)} required /><Field label="Precio por litro (€/l)" name="price" type="number" inputMode="decimal" min={0.001} max={20} step="0.001" value={price} onChange={e => setPrice(e.target.value)} required /><Field label="Gasolinera y localidad" name="station" maxLength={200} placeholder="Ej.: Estación Norte, Valencia" required /></> : <><label>Trabajo de taller<select aria-label="Trabajo de taller" name="kind" value={service} onChange={e => setService(e.target.value as ServiceKind)}>{Object.entries(serviceNames).map(([id, name]) => <option value={id} key={id}>{name}</option>)}</select></label><Field label="Taller" name="workshop" maxLength={200} required /><Field label="Coste total (€)" name="cost" type="number" min={0} step="0.01" inputMode="decimal" required /></>}</div>{kind === 'fuel' ? <><label className="fleet-checkbox"><input type="checkbox" name="full" /> He llenado el depósito</label><p className="fuel-total">Importe calculado <strong>{money(Number(liters) * Number(price) || 0)}</strong></p><p className="muted">La matrícula y el trabajador se guardan automáticamente. Copia los litros y el precio del ticket.</p></> : <><label>Qué se ha hecho<textarea name="description" rows={3} maxLength={2000} required placeholder="Trabajo realizado, piezas sustituidas y observaciones" /></label>{service !== 'aceite' && <label className="fleet-checkbox"><input type="checkbox" name="oilChanged" /> También se cambió el aceite</label>}{service === 'itv' && <p className="muted">Después de guardar, actualiza la fecha de validez en «Datos del vehículo e intervalos».</p>}</>}{error && <p className="error" role="alert">{error}</p>}<button className="btn btn-primary" disabled={busy}>{busy ? 'Guardando…' : kind === 'fuel' ? 'Guardar repostaje' : 'Guardar trabajo de taller'}</button></form>
}
function VehicleForm({ vehicle, done }: { vehicle?: Vehicle; done: () => void }) {
  const [error, setError] = useState(''), [busy, setBusy] = useState(false)
  const fleet = useFleet()
  const v: Vehicle = vehicle ?? { id: fleetId(), plate: '', model: '', fuel: 'Diésel', year: new Date().getFullYear(), worker: '', vin: '', baselineAt: localDateTime(), baselineKm: 0, status: 'En servicio', revisionInterval: 30000, oilInterval: 30000, warningKm: 2000, itvUntil: '', insuranceUntil: '', notes: '' }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return
    const fields = new FormData(event.currentTarget), str = (key: string) => String(fields.get(key) ?? ''), num = (key: string) => Number(fields.get(key))
    const value: Vehicle = { ...v, plate: str('plate'), model: str('model'), fuel: str('fuel'), year: num('year'), worker: str('worker') as WorkerId | '', vin: str('vin'), baselineAt: str('baselineAt'), baselineKm: num('baselineKm'), status: str('status') as Vehicle['status'], revisionInterval: num('revisionInterval'), oilInterval: num('oilInterval'), warningKm: num('warningKm'), itvUntil: str('itvUntil'), insuranceUntil: str('insuranceUntil'), notes: str('notes') }
    setBusy(true);setError('')
    try { await saveFleet({ type: 'vehicle', vehicle: value }); done() } catch (e) { setError(e instanceof Error ? e.message : 'No se ha podido guardar.'); setBusy(false) }
  }
  return <form className="fleet-form" onSubmit={submit}><div className="form-grid"><Field label="Matrícula" name="plate" defaultValue={v.plate} maxLength={20} required /><Field label="Marca y modelo" name="model" defaultValue={v.model} maxLength={100} required /><label>Trabajador asignado<select aria-label="Trabajador asignado" name="worker" defaultValue={v.worker}><option value="">Sin asignar</option>{workers.map(w => <option key={w.id} value={w.id} disabled={fleet.vehicles.some(other => other.id !== v.id && other.worker === w.id)}>{w.name}</option>)}</select></label><label>Estado<select aria-label="Estado" name="status" defaultValue={v.status}>{['En servicio', 'En taller', 'Fuera de servicio'].map(s => <option key={s}>{s}</option>)}</select></label><Field label="Kilómetros de la lectura inicial" name="baselineKm" type="number" inputMode="numeric" min={0} step={1} defaultValue={v.baselineKm} required /><Field label="Fecha de esa lectura" name="baselineAt" type="datetime-local" defaultValue={v.baselineAt} max={localDateTime()} required /></div><h3>Mantenimiento</h3><p className="muted">30.000 km es el intervalo inicial de ejemplo. Ajusta cada valor al plan del vehículo. Registra el último mantenimiento en «Registrar taller» para calcular el siguiente.</p><div className="form-grid"><Field label="Revisión cada (km)" name="revisionInterval" type="number" min={1} step={1} defaultValue={v.revisionInterval} required /><Field label="Cambio de aceite cada (km)" name="oilInterval" type="number" min={1} step={1} defaultValue={v.oilInterval} required /><Field label="Avisar cuando queden (km)" name="warningKm" type="number" min={0} step={1} defaultValue={v.warningKm} required /><Field label="ITV válida hasta" name="itvUntil" type="date" defaultValue={v.itvUntil} /><Field label="Seguro válido hasta" name="insuranceUntil" type="date" defaultValue={v.insuranceUntil} /></div><details className="secondary-details" open={!vehicle}><summary>Más datos del vehículo</summary><div className="form-grid"><Field label="Combustible" name="fuel" defaultValue={v.fuel} maxLength={50} required /><Field label="Año" name="year" type="number" min={1950} max={new Date().getFullYear() + 1} defaultValue={v.year} required /><Field label="Número de bastidor (opcional)" name="vin" defaultValue={v.vin} maxLength={40} /></div><label>Observaciones<textarea name="notes" rows={3} maxLength={2000} defaultValue={v.notes} /></label></details>{error && <p className="error" role="alert">{error}</p>}<button className="btn btn-primary" disabled={busy}>{busy ? 'Guardando…' : 'Guardar furgoneta'}</button></form>
}

export function FleetMapLabel({ worker }: { worker: WorkerId }) {
  const fleet = useFleet(), vehicle = fleet.vehicles.find(v => v.worker === worker)
  return <>{vehicle ? vehicle.plate : 'Sin furgoneta asignada'}</>
}
export function FleetPresentation() {
  const fleet = useFleet()
  return <div className="scene-fleet-health">{fleet.vehicles.slice(0, 2).map(v => { const next = maintenance(fleet, v, 'revision'); return <div key={v.id}><Truck size={30} /><span className="vehicle-plate">{v.plate}</span><h2>{n(vehicleKm(fleet, v))} km</h2><p>{next.remaining === undefined ? 'Última revisión por registrar' : next.remaining <= 0 ? 'Revisión pendiente' : 'Revisión en ' + n(next.remaining) + ' km'}</p></div> })}<p>Repostar → actualizar kilómetros → anticipar el taller</p></div>
}
