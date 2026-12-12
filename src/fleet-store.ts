import { useSyncExternalStore } from 'react'
import { applyFleet, localDateTime, type Fleet, type FleetAction, type Vehicle } from './fleet-model'

const key = 'stic-dasef-fleet-v1'
const listeners = new Set<() => void>()
function seed(): Fleet {
  const ago = (days: number) => localDateTime(new Date(Date.now() - days * 86400000))
  const later = (days: number) => localDateTime(new Date(Date.now() + days * 86400000)).slice(0, 10)
  const base: Omit<Vehicle, 'id' | 'plate' | 'model' | 'worker' | 'baselineKm'> = { fuel: 'Diésel', year: 2021, vin: '', baselineAt: ago(10), status: 'En servicio', revisionInterval: 30000, oilInterval: 30000, warningKm: 2000, itvUntil: later(120), insuranceUntil: later(240), notes: 'Datos ficticios de demostración. Confirmar los intervalos con el plan del fabricante.' }
  return { version: 1, vehicles: [
    { ...base, id: 'van-marcos', plate: '4821 LKD', model: 'Renault Trafic', worker: 'marcos', baselineKm: 88400 },
    { ...base, id: 'van-elena', plate: '7360 MBC', model: 'Ford Transit Custom', worker: 'elena', baselineKm: 120100, itvUntil: later(20) },
  ], refuels: [
    { id: 'fuel-m1', vehicleId: 'van-marcos', at: ago(8), km: 88500, liters: 54, price: 1.459, station: 'Estación de ejemplo · Valencia', full: true, recordedBy: 'marcos' },
    { id: 'fuel-m2', vehicleId: 'van-marcos', at: ago(1), km: 89200, liters: 56, price: 1.479, station: 'Estación de ejemplo · Patraix', full: true, recordedBy: 'marcos' },
    { id: 'fuel-e1', vehicleId: 'van-elena', at: ago(2), km: 120800, liters: 62, price: 1.469, station: 'Estación de ejemplo · Cabanyal', full: false, recordedBy: 'elena' },
  ], services: [
    { id: 'service-m1', vehicleId: 'van-marcos', at: ago(210), km: 60000, kind: 'revision', workshop: 'Taller de ejemplo', cost: 285, description: 'Revisión y cambio de aceite y filtros.', oilChanged: true, recordedBy: 'oficina' },
    { id: 'service-e1', vehicleId: 'van-elena', at: ago(260), km: 90000, kind: 'revision', workshop: 'Taller de ejemplo', cost: 310, description: 'Revisión y cambio de aceite y filtros.', oilChanged: true, recordedBy: 'oficina' },
  ] }
}
let state: Fleet = seed()
function read(): Fleet {
  const saved = localStorage.getItem(key)
  if (!saved) return state
  const value = JSON.parse(saved) as Fleet
  if (value.version !== 1 || !Array.isArray(value.vehicles) || !Array.isArray(value.refuels) || !Array.isArray(value.services)) throw Error('No se pueden leer los datos de la flota. No se han sobrescrito.')
  return value
}
try { state = read() } catch { /* No sobrescribir datos que no se pueden leer. */ }
function publish(next: Fleet) { state = next; listeners.forEach(fn => fn()) }
window.addEventListener('storage', event => { if (event.key === key || event.key === null) { try { publish(read()) } catch { window.dispatchEvent(new CustomEvent('dasef-storage-error')) } } })
export async function saveFleet(action: FleetAction) {
  const update = () => {
    const next = applyFleet(read(), action)
    try { localStorage.setItem(key, JSON.stringify(next)) } catch { throw Error('No se ha podido guardar. Comprueba el espacio disponible del navegador y vuelve a intentarlo.') }
    publish(next)
  }
  if (navigator.locks) await navigator.locks.request(key, update)
  else update()
}
export function useFleet() { return useSyncExternalStore(listener => { listeners.add(listener); return () => { listeners.delete(listener) } }, () => state) }
