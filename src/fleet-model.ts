import type { WorkerId } from './scenarios'

export type ServiceKind = 'revision' | 'aceite' | 'reparacion' | 'neumaticos' | 'itv'
export const serviceNames: Record<ServiceKind, string> = { revision: 'Revisión', aceite: 'Cambio de aceite', reparacion: 'Reparación', neumaticos: 'Neumáticos', itv: 'ITV' }
export type Vehicle = {
  id: string; plate: string; model: string; fuel: string; year: number; worker: WorkerId | ''; vin: string;
  baselineKm: number; baselineAt: string; status: 'En servicio' | 'En taller' | 'Fuera de servicio';
  revisionInterval: number; oilInterval: number; warningKm: number; itvUntil: string; insuranceUntil: string; notes: string;
}
export type Reading = { id: string; vehicleId: string; at: string; km: number; recordedBy: WorkerId | 'oficina' }
export type Refuel = Reading & { liters: number; price: number; station: string; full: boolean }
export type Service = Reading & { kind: ServiceKind; workshop: string; cost: number; description: string; oilChanged: boolean }
export type Fleet = { version: 1; vehicles: Vehicle[]; refuels: Refuel[]; services: Service[] }
export type FleetAction = { type: 'vehicle'; vehicle: Vehicle } | { type: 'fuel'; record: Refuel } | { type: 'service'; record: Service }
export type Alert = { label: string; text: string; severity: 'overdue' | 'soon' | 'unknown' }
export const fuelCost = (item: Refuel) => Math.round(item.liters * item.price * 100) / 100
export const vehicleReadings = (fleet: Fleet, id: string) => [...fleet.refuels, ...fleet.services].filter(item => item.vehicleId === id).sort((a, b) => a.at.localeCompare(b.at) || a.km - b.km)
export const vehicleKm = (fleet: Fleet, vehicle: Vehicle) => Math.max(vehicle.baselineKm, ...vehicleReadings(fleet, vehicle.id).map(item => item.km))
export const lastFuel = (fleet: Fleet, id: string) => fleet.refuels.filter(item => item.vehicleId === id).sort((a, b) => b.at.localeCompare(a.at) || b.km - a.km)[0]
export function lastService(fleet: Fleet, id: string, kind: 'revision' | 'aceite') {
  return fleet.services.filter(item => item.vehicleId === id && (item.kind === kind || kind === 'aceite' && item.oilChanged)).sort((a, b) => b.at.localeCompare(a.at) || b.km - a.km)[0]
}
export function maintenance(fleet: Fleet, vehicle: Vehicle, kind: 'revision' | 'aceite') {
  const last = lastService(fleet, vehicle.id, kind)
  const interval = kind === 'revision' ? vehicle.revisionInterval : vehicle.oilInterval
  return { last, interval, due: last ? last.km + interval : undefined, remaining: last ? last.km + interval - vehicleKm(fleet, vehicle) : undefined }
}
export function vehicleAlerts(fleet: Fleet, vehicle: Vehicle, today: string): Alert[] {
  const alerts: Alert[] = []
  for (const kind of ['revision', 'aceite'] as const) {
    const { remaining } = maintenance(fleet, vehicle, kind)
    if (remaining === undefined) alerts.push({ label: serviceNames[kind], text: 'Falta registrar el último mantenimiento.', severity: 'unknown' })
    else if (remaining <= vehicle.warningKm) alerts.push({ label: serviceNames[kind], text: remaining <= 0 ? `Pendiente · ${Math.abs(remaining).toLocaleString('es-ES')} km sobre el intervalo` : `Quedan ${remaining.toLocaleString('es-ES')} km`, severity: remaining <= 0 ? 'overdue' : 'soon' })
  }
  for (const [label, until] of [['ITV', vehicle.itvUntil], ['Seguro', vehicle.insuranceUntil]]) {
    if (!until) alerts.push({ label, text: 'Fecha pendiente de registrar.', severity: 'unknown' })
    else {
      const days = Math.round((Date.parse(until + 'T12:00:00Z') - Date.parse(today + 'T12:00:00Z')) / 86400000)
      if (days <= 30) alerts.push({ label, text: days < 0 ? `Vencido desde ${until.split('-').reverse().join('/')}` : days === 0 ? 'Vence hoy' : `Vence en ${days} días`, severity: days < 0 ? 'overdue' : 'soon' })
    }
  }
  if (vehicle.status !== 'En servicio') alerts.unshift({ label: vehicle.status, text: 'Estado informativo del vehículo.', severity: 'soon' })
  return alerts
}
// Solo se estima consumo entre depósitos llenos. Los repostajes parciales intermedios se suman.
export function consumption(fleet: Fleet, id: string) {
  const entries = fleet.refuels.filter(item => item.vehicleId === id).sort((a, b) => a.at.localeCompare(b.at) || a.km - b.km)
  const full = entries.map((item, index) => item.full ? index : -1).filter(index => index >= 0)
  const end = full.at(-1) ?? -1
  const start = full.at(-2) ?? -1
  if (start < 0 || end < 0 || entries[end].km <= entries[start].km) return undefined
  const liters = entries.slice(start + 1, end + 1).reduce((sum, item) => sum + item.liters, 0)
  return { value: liters / (entries[end].km - entries[start].km) * 100, from: entries[start], to: entries[end] }
}
export function applyFleet(fleet: Fleet, action: FleetAction): Fleet {
  if (action.type === 'vehicle') {
    const v = action.vehicle
    if (!v.plate.trim() || !v.model.trim() || !['En servicio', 'En taller', 'Fuera de servicio'].includes(v.status) || !Number.isInteger(v.year) || v.year < 1950 || v.year > new Date().getFullYear() + 1) throw Error('Revisa la matrícula, el modelo y el año.')
    if ([v.baselineKm, v.revisionInterval, v.oilInterval, v.warningKm].some(item => !Number.isSafeInteger(item) || item < 0) || !v.revisionInterval || !v.oilInterval || !validDateTime(v.baselineAt)) throw Error('Revisa el kilometraje, su fecha y los intervalos de mantenimiento.')
    if ([v.itvUntil, v.insuranceUntil].some(date => date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date))) throw Error('Revisa las fechas de ITV y seguro.')
    if (v.worker && !['marcos', 'elena'].includes(v.worker)) throw Error('Selecciona un trabajador válido.')
    if (fleet.vehicles.some(item => item.id !== v.id && item.plate.replace(/\s/g, '').toUpperCase() === v.plate.replace(/\s/g, '').toUpperCase())) throw Error('Esa matrícula ya está registrada.')
    if (v.worker && fleet.vehicles.some(item => item.id !== v.id && item.worker === v.worker)) throw Error('Ese trabajador ya tiene una furgoneta. Retira antes la asignación anterior.')
    checkReading(fleet, v.id, v.baselineAt, v.baselineKm, true)
    const saved = { ...v, plate: v.plate.trim().toUpperCase(), model: v.model.trim() }
    return { ...fleet, vehicles: fleet.vehicles.some(item => item.id === v.id) ? fleet.vehicles.map(item => item.id === v.id ? saved : item) : [...fleet.vehicles, saved] }
  }
  const record = action.record
  if (!fleet.vehicles.some(item => item.id === record.vehicleId)) throw Error('No se encuentra la furgoneta.')
  const owner = fleet.vehicles.find(item => item.id === record.vehicleId)!
  if (record.recordedBy !== 'oficina' && record.recordedBy !== owner.worker) throw Error('Solo puedes registrar datos de tu vehículo asignado.')
  if ([...fleet.refuels, ...fleet.services].some(item => item.id === record.id)) return fleet
  checkReading(fleet, record.vehicleId, record.at, record.km)
  if (action.type === 'fuel') {
    const r = action.record
    if (![r.liters, r.price].every(item => Number.isFinite(item) && item > 0) || r.liters > 500 || r.price > 20 || !r.station.trim()) throw Error('Indica litros, precio por litro y gasolinera válidos.')
    return { ...fleet, refuels: [...fleet.refuels, { ...r, station: r.station.trim() }] }
  }
  const r = action.record
  if (!(r.kind in serviceNames) || !Number.isFinite(r.cost) || r.cost < 0 || !r.workshop.trim() || !r.description.trim()) throw Error('Indica el trabajo realizado, taller y coste válido (0 si no tuvo coste).')
  return { ...fleet, services: [...fleet.services, { ...r, workshop: r.workshop.trim(), description: r.description.trim() }] }
}
function validDateTime(at: string) { return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(at) && Number.isFinite(Date.parse(at)) && localDateTime(new Date(at)) === at && at <= localDateTime() }
function checkReading(fleet: Fleet, id: string, at: string, km: number, baseline = false) {
  if (!validDateTime(at) || !Number.isSafeInteger(km) || km < 0) throw Error('Indica una fecha no futura y kilómetros enteros válidos.')
  const vehicle = fleet.vehicles.find(item => item.id === id)
  const readings = [...vehicleReadings(fleet, id), ...(!baseline && vehicle ? [{ at: vehicle.baselineAt, km: vehicle.baselineKm }] : [])]
  if (readings.some(item => item.at <= at && item.km > km || item.at > at && item.km < km)) throw Error('Los kilómetros no encajan con las lecturas anteriores o posteriores. Comprueba la fecha y el cuentakilómetros.')
}
export function localDateTime(date = new Date()) { return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16) }
