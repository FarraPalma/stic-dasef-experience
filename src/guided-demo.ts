import { initialWorkspace, reduceDemo, type Action, type Workspace } from './demo'
import { approach, canClaim, distance, type WorkReport } from './field'
import { simTime, startOf } from './planning'
import { appointmentDays, isPriority, minutes, notices, workers, type GuardSettings, type NoticeType } from './scenarios'
import type { CityFrame } from './cinematic-city'

export const groups = ['Recepción', 'Coordinación', 'Asignación', 'Desplazamiento', 'Intervención', 'Cierre'] as const
export type GuidedRole = 'office' | 'client' | 'worker' | 'alerts' | 'field' | 'report'
export type GuidedGroup = typeof groups[number]
export type GuidedStep = {
  title: string
  detail: string
  group: GuidedGroup
  role: GuidedRole
  shot: CityFrame['shot']
  workspace: Workspace
  now: number
  action?: string
}

function exampleReport(): WorkReport {
  const canvas = document.createElement('canvas')
  canvas.width = 200
  canvas.height = 112
  const painting = canvas.getContext('2d')!
  painting.fillStyle = '#e6efeb'
  painting.fillRect(0, 0, 200, 112)
  painting.strokeStyle = '#537580'
  painting.lineWidth = 19
  painting.lineJoin = 'round'
  painting.beginPath()
  painting.moveTo(20, 36)
  painting.lineTo(120, 36)
  painting.lineTo(120, 88)
  painting.lineTo(181, 88)
  painting.stroke()
  painting.fillStyle = '#0d8078'
  painting.fillRect(61, 22, 24, 28)
  return {
    notes: 'Se completó la intervención y se comprobó el resultado.',
    result: 'Resuelto', materials: 'Sin material', observations: 'Parte de ejemplo del recorrido guiado.',
    photos: [{ name: 'Ilustración de comprobación.png', data: canvas.toDataURL('image/png') }],
    justification: 'Firma omitida en la reproducción guiada.',
  }
}

export function guidedDemo(type: NoticeType, intake: 'office' | 'field', start: number, guard?: GuardSettings): GuidedStep[] {
  let now = start
  let workspace = initialWorkspace(now, guard)
  const steps: GuidedStep[] = []
  const state = () => workspace.cases[type]
  const act = (action: Action, elapsed = 1) => {
    now += elapsed * minutes
    workspace = reduceDemo(workspace, { type: 'case', notice: type, action }, now)
  }
  const add = (group: GuidedGroup, title: string, detail: string, role: GuidedRole, shot: GuidedStep['shot'], action?: string) =>
    steps.push({ group, title, detail, role, shot, workspace, now, action })

  const field = type === 'guard' || (intake === 'field' && (type === 'normal' || type === 'urgent'))
  add('Recepción', 'El equipo en el mapa', 'DASEF ve quién está disponible antes de repartir el siguiente aviso.', 'office', 'wide', 'Simular alerta')
  add('Recepción', 'Entra un aviso',
    type === 'guard' ? 'El aviso llega al titular del turno para que pueda actuar sin despertar al resto del equipo.' :
      field ? 'El técnico ve los avisos que puede atender y puede reservar uno desde el móvil.' : 'Oficina reúne cliente, dirección y motivo para preparar la visita sin volver a pedirlos.',
    type === 'guard' ? 'worker' : field ? 'field' : 'office', 'alert', field ? type === 'guard' ? 'Aceptar guardia' : 'Coger aviso' : 'Aceptar aviso')

  if (type === 'guard') {
    const actor = state().guardWorker
    if (actor) act({ type: 'guardReply', actor, accepted: true }, .5)
  } else if (field) {
    const actor = workers.find(worker => canClaim(workspace, state(), worker.id, now))?.id
    if (actor) act({ type: 'claim', actor })
  } else act({ type: 'accept' })

  if (type === 'normal' && field) {
    add('Coordinación', 'El trabajador reserva el aviso', 'Oficina ve quién lo ha cogido y evita que dos técnicos preparen la misma visita.', 'alerts', 'assignment', 'Ver WhatsApp del cliente')
  }
  if (state().phase === 'negotiating') {
    add('Coordinación', 'WhatsApp pide disponibilidad', 'El cliente indica cuándo puede recibir al técnico y oficina evita llamadas de ida y vuelta.', 'client', 'assignment', 'Responder con disponibilidad')
    act({ type: 'reply', text: 'Puedo el ' + appointmentDays[0].name + ' por la tarde.' })
    add('Coordinación', 'El cliente revisa la propuesta', 'WhatsApp propone un hueco libre y permite corregir la hora antes de cerrar la cita.', 'client', 'assignment', 'Dar conformidad')
    act({ type: 'reply', text: 'Sí, me viene bien.' })
  }
  const reviewed = state().phase === 'review'
  if (reviewed) {
    add('Asignación', type === 'urgent' ? 'Oficina revisa la asignación' : 'Oficina revisa la cita',
      type === 'diy' ? 'La propuesta prioriza la cercanía para reducir desplazamientos entre trabajos.' :
        type === 'direct' ? 'DASEF conserva las visitas anteriores para atender al cliente con su historial a mano.' :
        type === 'urgent' ? 'Oficina compara llegada y plazo para decidir si conviene reorganizar la jornada.' :
        'Oficina comprueba la franja aceptada y conserva la decisión final sobre la agenda.', 'office', 'assignment',
      type === 'urgent' ? 'Aprobar asignación' : 'Aprobar cita')
    act({ type: 'approve' })
  }
  const slot = state().appointment
  if (!slot) {
    const detail = 'Oficina detecta que falta cobertura y puede revisar opciones antes de prometer una hora.'
    if (reviewed) steps[steps.length - 1] = { ...steps.at(-1)!, title: 'Asignación pendiente', detail, workspace, now, action: undefined }
    else add('Asignación', 'Asignación pendiente', detail, 'office', 'assignment')
    return steps
  }
  const actor = slot.worker
  if (type === 'urgent' && field) {
    add('Asignación', 'Oficina recibe la aceptación', 'Oficina recibe el nombre del técnico que atenderá la urgencia y puede seguir su avance.', 'alerts', 'assignment', 'Ver tarjeta del trabajador')
  }
  if (type !== 'guard') {
    add('Asignación', 'El trabajador recibe la intervención', 'El técnico recibe horario, duración y ubicación juntos para preparar la salida.', 'worker', 'assignment', 'Abrir intervención')
  }
  add('Asignación', type === 'guard' ? 'Guardia aceptada por el titular' : 'El trabajador abre la intervención',
    type === 'guard' ? 'El turno ya autoriza al titular y el reloj permite vigilar la llegada.' : 'La app muestra el destino confirmado para que el técnico pueda iniciar la ruta.',
    'field', 'assignment', 'Marcar en camino')
  const travel = state().plan?.travel ?? approach(workspace, state(), actor, now).eta
  act({ type: 'advance', actor }, Math.max(0, startOf(slot) - simTime(state(), now) - travel))
  const atDestination = distance(state().departurePoint!, notices[type].location) === 0
  add('Desplazamiento', atDestination ? 'El técnico ya está en la ubicación' : 'La furgoneta sale hacia el aviso', atDestination ?
    'El técnico ya está en la ubicación y el parte refleja el tiempo real de desplazamiento.' : type === 'guard' ?
    'La app registra el trayecto y mantiene el turno en silencio salvo incidencia.' : 'Al registrar la salida, cliente y oficina saben que el técnico está en camino.',
    type === 'guard' ? 'field' : 'client', atDestination ? 'site' : 'route', 'Confirmar llegada')
  act({ type: 'advance', actor }, atDestination ? 0 : travel)
  add('Desplazamiento', 'El trabajador llega al destino', isPriority(type)
    ? 'El registro de llegada detiene el contador y permite comprobar el cumplimiento del plazo.'
    : 'La llegada separa el trayecto del trabajo para que DASEF pueda medir ambos.',
    type === 'guard' ? 'field' : 'alerts', 'site', 'Iniciar intervención')
  act({ type: 'advance', actor })
  add('Intervención', 'Comienza el trabajo', 'La app mide la intervención desde el inicio para distinguirla del viaje y del cierre.', 'field', 'site', 'Finalizar trabajo')
  act({ type: 'advance', actor }, slot.duration)
  add('Cierre', 'El trabajador prepara el parte', 'El técnico reúne resultado, material, foto y firma o motivo para evitar datos pendientes.', 'field', 'site', 'Cerrar parte de ejemplo')
  act({ type: 'close', actor, report: exampleReport() }, 2)
  add('Cierre', type === 'guard' ? 'Parte disponible en dirección' : 'Parte disponible en oficina',
    type === 'guard' ? 'Dirección ya puede revisar el parte y recibirá el resumen en el horario previsto.' : 'Oficina recibe el parte y puede consultar tiempos y evidencias sin perseguir al técnico.',
    'report', 'close')
  return steps
}
