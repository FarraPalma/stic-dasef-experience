import {
  Activity, ArrowRightLeft, CalendarDays, CarFront, ChartNoAxesCombined, CircleCheck,
  ClipboardList, Headset, House, LayoutDashboard, MessageCircle, Radio, Shield, Smartphone, Wrench,
} from 'lucide-react'

export type SceneKind = 'cover' | 'process' | 'connected' | 'record' | 'planning' | 'worker' | 'priority' | 'direction' | 'demo' | 'fleet' | 'call' | 'reserved' | 'conversation' | 'closing'

// La composición cambia por escena; el contenido comercial completo se conserva en las notas.
export const sceneKinds: SceneKind[] = ['cover', 'process', 'connected', 'record', 'planning', 'worker', 'priority', 'direction', 'demo', 'fleet', 'call', 'reserved', 'conversation', 'reserved', 'closing']

export const slides = [
  { title: 'Bienvenida', headline: 'Cada aviso,\nun siguiente paso.', body: 'Una experiencia de STIC para Grupo DASEF.', icon: House, points: ['Una operación conectada', 'Una demostración de principio a fin'] },
  { title: 'Procesos actuales de DASEF', headline: 'Del aviso a la calle.', body: 'La oficina organiza el trabajo. El equipo de campo lo ejecuta. El cliente necesita saber cuándo le atenderán.', icon: ClipboardList, points: ['Recepción y revisión del aviso', 'Coordinación de agenda y comunicación'] },
  { title: 'Plataforma conectada', headline: 'Un expediente,\ntres puntos de vista.', body: 'Oficina, trabajador y cliente consultan la información que necesitan en su propio canal.', icon: ArrowRightLeft, points: ['Oficina · decisiones y seguimiento', 'Trabajador · agenda y estados', 'Cliente · WhatsApp'] },
  { title: 'Gestión de siniestros', headline: 'El responsable\ntiene el control.', body: 'El aviso llega con los datos del cliente. El responsable decide si lo acepta y cómo preparar la intervención.', icon: Shield, points: ['Revisar el aviso y estimar duración', 'Aceptar, llamar o rechazar'], path: '/demo/oficina', action: 'Abrir centro de operaciones' },
  { title: 'Planificación diaria', headline: 'Encontrar un hueco\nque encaje.', body: 'El asistente cruza la disponibilidad del cliente con la agenda y la duración prevista.', icon: CalendarDays, points: ['Asignación manual o automática', 'Propuesta con fecha, técnico y duración'], path: '/demo/oficina', action: 'Ver la agenda' },
  { title: 'Aplicación de trabajadores', headline: 'La jornada,\nen el móvil.', body: 'El trabajador coge siniestros compatibles, sigue su recorrido y registra la visita hasta firmar y cerrar el parte.', icon: Smartphone, points: ['Bandeja de siniestros y asignación exclusiva', 'Cronómetros, fotografías y firma del cliente'], path: '/demo/trabajador', action: 'Abrir app del trabajador' },
  { title: 'Urgencias y guardias', headline: 'Responder a tiempo.', body: 'El trabajador designado acepta la guardia directamente. El responsable consulta el parte al finalizar y recibe el resumen por WhatsApp en horario configurado. Las incidencias excepcionales escalan durante la guardia.', icon: Activity, points: ['Urgencia · 4 h de atención, desde recepción como criterio provisional', 'Guardia · 3 h para llegar y escalado excepcional'], path: '/demo/oficina', action: 'Ver avisos prioritarios' },
  { title: 'Dirección y oficina', headline: 'Ver qué sigue\npendiente.', body: 'Dirección consulta la flota, los tiempos y el histórico de partes. Los resúmenes de guardia reúnen el trabajo, las evidencias y el cumplimiento del plazo.', icon: LayoutDashboard, path: '/demo/direccion', action: 'Abrir dirección' },
  { title: 'Experiencia en directo', headline: 'Sigamos un aviso\nde principio a fin.', body: 'Elige un siniestro normal, urgente, de guardia, un bricolaje o un servicio directo de DASEF.', icon: Radio, path: '/demo/oficina', action: 'Iniciar demostración' },
  { title: 'Vehículos', headline: 'Vehículos en la\noperación diaria.', body: 'Cada furgoneta tiene su ficha: matrícula, repostajes, kilómetros y taller. Cada lectura actualiza los avisos de revisión y aceite. DASEF Live conserva los recorridos y posiciones simuladas.', icon: CarFront, path: '/demo/oficina?seccion=flota', action: 'Ver las furgonetas' },
  { title: 'Llamadas', headline: 'Cuando conviene\nhablar por teléfono.', body: 'La oficina puede registrar una llamada simulada desde el aviso de la aseguradora.', icon: Headset, path: '/demo/oficina', action: 'Ver el expediente' },
  { title: 'Catálogo comercial', headline: 'Alarmas y\ntelecomunicaciones.', body: 'El catálogo comercial tiene un espacio reservado en la experiencia.', icon: Shield },
  { title: 'Agente WhatsApp', headline: 'La cita empieza\ncon una conversación.', body: 'El cliente concierta su cita y oficina la aprueba. El trabajador recibe una tarjeta con mapa, dirección y plazos. El cliente recibe el aviso de salida cuando el técnico inicia el desplazamiento.', icon: MessageCircle, path: '/demo/whatsapp', action: 'Abrir simulador WhatsApp' },
  { title: 'Rentabilidad y mantenimiento', headline: 'Medir el trabajo\npara planificar mejor.', body: 'El mantenimiento de furgonetas ya se consulta en la demostración. La rentabilidad forma parte de la evolución prevista.', icon: ChartNoAxesCombined },
  { title: 'Cierre', headline: 'Hablemos de\nla operación de DASEF.', body: 'El presupuesto se compartirá después de la reunión.', icon: CircleCheck, path: '/demo/oficina', action: 'Volver a la demostración' },
]

export const presentationSettings = {
  title: 'STIC × Grupo DASEF',
  keyboard: { previous: ['ArrowLeft', 'PageUp'], next: ['ArrowRight', 'PageDown', ' '] },
}

export const pendingViews = {
  '/stic': { title: 'Panel de presentadores', description: 'Espacio reservado para el futuro acceso privado de presentadores.', icon: Wrench },
}
