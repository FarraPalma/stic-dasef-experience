import { test } from 'node:test'
import assert from 'node:assert/strict'
import { applyFleet, consumption, fuelCost, maintenance, vehicleAlerts, vehicleKm, type Fleet, type FleetAction, type Refuel, type Service, type Vehicle } from '../src/fleet-model.ts'

const vehicle: Vehicle = { id: 'v1', plate: '1234 ABC', model: 'Demo', fuel: 'Diésel', year: 2020, worker: 'marcos', vin: '', baselineKm: 30000, baselineAt: '2025-01-01T10:00', status: 'En servicio', revisionInterval: 30000, oilInterval: 15000, warningKm: 2000, itvUntil: '2027-01-01', insuranceUntil: '2027-02-01', notes: '' }
const service: Service = { id: 's1', vehicleId: 'v1', at: '2025-01-01T10:00', km: 30000, recordedBy: 'oficina', kind: 'revision', workshop: 'Taller', cost: 100, description: 'Revisión y aceite', oilChanged: true }
const initial = (): Fleet => ({ version: 1, vehicles: [{ ...vehicle }], services: [{ ...service }], refuels: [] })
const fuel = (km: number, at: string, extra: Partial<Refuel> = {}): FleetAction => ({ type: 'fuel', record: { id: crypto.randomUUID(), vehicleId: 'v1', at, km, recordedBy: 'marcos', liters: 50, price: 1.459, station: 'Valencia', full: false, ...extra } })

test('repostar actualiza kilómetros y avisa por cada mantenimiento independiente', () => {
  const fleet = applyFleet(initial(), fuel(44000, '2025-06-01T10:00'))
  assert.equal(vehicleKm(fleet, vehicle), 44000)
  assert.equal(maintenance(fleet, vehicle, 'revision').remaining, 16000)
  assert.equal(maintenance(fleet, vehicle, 'aceite').remaining, 1000)
  assert.equal(vehicleAlerts(fleet, vehicle, '2025-06-01').find(a => a.label === 'Cambio de aceite')?.severity, 'soon')
  const overdue = applyFleet(fleet, fuel(60000, '2025-12-01T10:00'))
  assert.equal(vehicleAlerts(overdue, vehicle, '2025-12-01').find(a => a.label === 'Revisión')?.severity, 'overdue')
})
test('el taller reinicia solo el intervalo correspondiente; una reparación no reinicia la revisión', () => {
  let fleet = applyFleet(initial(), fuel(60500, '2025-11-01T10:00'))
  fleet = applyFleet(fleet, { type: 'service', record: { ...service, id: 's2', at: '2025-11-02T10:00', km: 60500, kind: 'reparacion', oilChanged: false } })
  assert.equal(maintenance(fleet, vehicle, 'revision').due, 60000)
  fleet = applyFleet(fleet, { type: 'service', record: { ...service, id: 's3', at: '2025-11-03T10:00', km: 60500, kind: 'aceite', oilChanged: true } })
  assert.equal(maintenance(fleet, vehicle, 'aceite').due, 75500)
  assert.equal(maintenance(fleet, vehicle, 'revision').due, 60000)
})
test('se admiten lecturas históricas coherentes y se rechazan retrocesos o saltos contra el historial', () => {
  const fleet = applyFleet(initial(), fuel(40000, '2025-06-01T10:00'))
  assert.throws(() => applyFleet(fleet, fuel(39999, '2025-06-02T10:00')), /no encajan/)
  assert.throws(() => applyFleet(fleet, fuel(45000, '2025-05-01T10:00')), /no encajan/)
  assert.equal(applyFleet(fleet, fuel(35000, '2025-05-01T10:00')).refuels.length, 2)
  assert.throws(() => applyFleet(fleet, fuel(40001, '2099-01-01T10:00')), /fecha no futura/)
  assert.throws(() => applyFleet(fleet, fuel(NaN, '2025-06-02T10:00')), /kilómetros enteros/)
  assert.throws(() => applyFleet(fleet, fuel(41000, '2025-06-02T10:00', { recordedBy: 'elena' })), /tu vehículo asignado/)
})
test('consumo entre llenos incluye parciales y excluye combustible anterior y posterior', () => {
  let fleet = applyFleet(initial(), fuel(30010, '2025-01-02T10:00', { full: true, liters: 40 }))
  assert.equal(consumption(fleet, 'v1'), undefined)
  fleet = applyFleet(fleet, fuel(30310, '2025-01-03T10:00', { liters: 20 }))
  fleet = applyFleet(fleet, fuel(31010, '2025-01-05T10:00', { full: true, liters: 60 }))
  fleet = applyFleet(fleet, fuel(31310, '2025-01-06T10:00', { liters: 20 }))
  assert.equal(consumption(fleet, 'v1')?.value, 8)
  assert.equal(fuelCost(fleet.refuels[0]), 58.36)
})
test('sin historial no se inventa una fecha de revisión; ITV y seguro avisan por fecha', () => {
  const fleet = { ...initial(), services: [] }
  assert.equal(maintenance(fleet, vehicle, 'revision').due, undefined)
  assert.equal(vehicleAlerts(fleet, vehicle, '2026-12-20').find(a => a.label === 'ITV')?.severity, 'soon')
  assert.equal(vehicleAlerts(fleet, vehicle, '2027-01-02').find(a => a.label === 'ITV')?.severity, 'overdue')
})
test('matrícula única, asignación única y lectura inicial coherente al editar', () => {
  const fleet = initial()
  assert.throws(() => applyFleet(fleet, { type: 'vehicle', vehicle: { ...vehicle, id: 'v2', worker: '', plate: '1234 abc' } }), /matrícula/)
  assert.throws(() => applyFleet(fleet, { type: 'vehicle', vehicle: { ...vehicle, id: 'v2', plate: '5678 DEF' } }), /ya tiene una furgoneta/)
  assert.throws(() => applyFleet(fleet, { type: 'vehicle', vehicle: { ...vehicle, baselineAt: '2025-02-01T10:00', baselineKm: 20000 } }), /no encajan/)
})

test('una segunda lectura en el mismo minuto tampoco puede retroceder', () => {
  const fleet = applyFleet(initial(), fuel(40000, '2025-06-01T10:00'))
  assert.throws(() => applyFleet(fleet, fuel(39999, '2025-06-01T10:00')), /no encajan/)
})
