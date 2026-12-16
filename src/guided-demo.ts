import { initialWorkspace, reduceDemo, type Action, type Workspace } from './demo'
import { canClaim, type WorkReport } from './field'
import { notices, workers, type NoticeType } from './scenarios'
import type { CityFrame } from './cinematic-city'

export type GuidedRole = 'office' | 'chat' | 'field' | 'report'
export type GuidedStep = {
  title: string
  detail: string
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

export function guidedDemo(type: NoticeType, intake: 'office' | 'field', start: number): GuidedStep[] {
  let now = start
  let workspace = initialWorkspace(now)
  const steps: GuidedStep[] = []
  const state = () => workspace.cases[type]
  const act = (action: Action, elapsed = 1) => {
    now += elapsed * 60_000
    workspace = reduceDemo(workspace, { type: 'case', notice: type, action }, now)
  }
  const add = (title: string, detail: string, role: GuidedRole, shot: GuidedStep['shot'], action?: string) =>
    steps.push({ title, detail, role, shot, workspace, now, action })

  const field = type === 'guard' || (intake === 'field' && (type === 'normal' || type === 'urgent'))
  add('El equipo en el mapa', 'Mira quién está libre y quién está ocupado antes de que entre el aviso.', 'office', 'wide', 'Simular alerta')
  add('Entra un aviso', field ? 'El aviso llega al trabajador autorizado para atenderlo.' : 'Oficina recibe el aviso y revisa los datos de la intervención.',
    field ? 'field' : 'office', 'alert', field ? type === 'guard' ? 'Aceptar guardia' : 'Coger aviso' : 'Aceptar aviso')

  if (type === 'guard') {
    const actor = state().guardWorker
    if (actor) act({ type: 'guardReply', actor, accepted: true })
  } else if (field) {
    const actor = workers.find(worker => canClaim(workspace, state(), worker.id, now))?.id
    if (actor) act({ type: 'claim', actor })
  } else act({ type: 'accept' })

  if (state().phase === 'negotiating') {
    add('El cliente recibe un WhatsApp', 'El asistente pide al cliente su disponibilidad para concertar la visita.', 'chat', 'assignment', 'Proponer una franja')
    act({ type: 'reply', text: 'Puedo el lunes por la tarde.' })
    add('Se propone una cita', 'El cliente revisa la franja calculada y confirma si le viene bien.', 'chat', 'assignment', 'Confirmar disponibilidad')
    act({ type: 'reply', text: 'Sí, me viene bien.' })
  }
  if (state().phase === 'review') {
    add(type === 'urgent' ? 'Oficina revisa la asignación' : 'Oficina revisa la cita', 'El responsable comprueba el técnico y la franja antes de aprobar.', 'office', 'assignment',
      type === 'urgent' ? 'Aprobar asignación' : 'Aprobar cita')
    act({ type: 'approve' })
  }
  const actor = state().appointment?.worker
  if (!actor) {
    add('Asignación pendiente', 'El aviso requiere una nueva revisión desde oficina.', 'office', 'assignment')
    return steps
  }
  add('La confirmación llega por WhatsApp', 'El cliente recibe la confirmación y la intervención queda disponible en la app del trabajador.', 'chat', 'assignment', 'Ver intervención')
  add('El trabajador abre la intervención', 'La app muestra el destino, la cita y la acción para registrar la salida.', 'field', 'assignment', 'Marcar en camino')
  act({ type: 'advance', actor })
  add('La furgoneta sale hacia el aviso', 'Al registrar el desplazamiento, el cliente recibe un WhatsApp con el nuevo estado.', 'field', 'route', 'Confirmar llegada')
  act({ type: 'advance', actor }, 18)
  add('El trabajador llega al destino', 'La llegada queda anotada. En urgencias y guardias se registra el cumplimiento del plazo.', 'field', 'site', 'Iniciar intervención')
  act({ type: 'advance', actor })
  add('Se realiza el trabajo', 'La app registra el tiempo desde el inicio hasta el fin de la intervención.', 'field', 'site', 'Finalizar trabajo')
  act({ type: 'advance', actor }, notices[type].duration)
  add('El trabajador prepara el parte', 'Completa el resultado, el material, la evidencia y la firma o su justificación.', 'field', 'site', 'Cerrar parte de ejemplo')
  act({ type: 'close', actor, report: exampleReport() }, 2)
  add('El parte vuelve a la oficina', type === 'guard' ? 'Dirección recibe el parte y el resumen de guardia queda programado en su horario.' : 'Oficina consulta el resultado, las evidencias y los tiempos del aviso.', 'report', 'wide')
  return steps
}
