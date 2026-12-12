import {
  Activity, ArrowRightLeft, CalendarDays, CarFront, ChartNoAxesCombined, CircleCheck,
  ClipboardList, Headset, House, LayoutDashboard, MessageCircle, Radio, Shield, Smartphone, Wrench,
} from 'lucide-react'

export const slides = [
  { title: 'Bienvenida', headline: 'Cada aviso,\nun siguiente paso.', body: 'Una experiencia de STIC para Grupo DASEF.', icon: House, points: ['Una operación conectada', 'Una demostración de principio a fin'] },
  { title: 'Procesos actuales de DASEF', headline: 'Del aviso a la calle.', body: 'La oficina organiza el trabajo. El equipo de campo lo ejecuta. El cliente necesita saber cuándo le atenderán.', icon: ClipboardList, points: ['Recepción y revisión del aviso', 'Coordinación de agenda y comunicación'] },
  { title: 'Plataforma conectada', headline: 'Un expediente,\ntres puntos de vista.', body: 'Oficina, trabajador y cliente consultan la información que necesitan en su propio canal.', icon: ArrowRightLeft, points: ['Oficina · decisiones y seguimiento', 'Trabajador · agenda y estados', 'Cliente · WhatsApp'] },
  { title: 'Gestión de siniestros', headline: 'El responsable\ntiene el control.', body: 'El aviso llega con los datos del cliente. El responsable decide si lo acepta y cómo preparar la intervención.', icon: Shield, points: ['Revisar el aviso y estimar duración', 'Aceptar, llamar o rechazar'], path: '/demo/oficina', action: 'Abrir centro de operaciones' },
  { title: 'Planificación diaria', headline: 'Encontrar un hueco\nque encaje.', body: 'El asistente cruza la disponibilidad del cliente con la agenda y la duración prevista.', icon: CalendarDays, points: ['Asignación manual o automática', 'Propuesta con fecha, técnico y duración'], path: '/demo/oficina', action: 'Ver la agenda' },
  { title: 'Aplicación de trabajadores', headline: 'La jornada,\nen el móvil.', body: 'El trabajador recibe la intervención confirmada y registra el avance desde el lugar de trabajo.', icon: Smartphone, points: ['Agenda y dirección de la visita', 'En camino, en intervención y finalizado'], path: '/demo/trabajador', action: 'Abrir app del trabajador' },
  { title: 'Urgencias y guardias', headline: 'Responder a tiempo.', body: 'Oficina controla los plazos, aprueba la asignación y sigue el desplazamiento hasta la llegada.', icon: Activity, points: ['Urgencia · 4 h de atención, desde recepción como criterio provisional', 'Guardia · 3 h de llegada y escalado configurable'], path: '/demo/oficina', action: 'Ver avisos prioritarios' },
  { title: 'Dirección y oficina', headline: 'Ver qué sigue\npendiente.', body: 'La oficina sigue el expediente desde la entrada hasta el cierre. La vista de dirección está prevista para una siguiente entrega.', icon: LayoutDashboard, path: '/demo/oficina', action: 'Abrir oficina' },
  { title: 'Experiencia en directo', headline: 'Sigamos un aviso\nde principio a fin.', body: 'Elige un siniestro normal, urgente, de guardia, un bricolaje o un servicio directo de DASEF.', icon: Radio, path: '/demo/oficina', action: 'Iniciar demostración' },
  { title: 'Vehículos', headline: 'Vehículos en la\noperación diaria.', body: 'La gestión de vehículos forma parte de la evolución prevista.', icon: CarFront },
  { title: 'Llamadas', headline: 'Cuando conviene\nhablar por teléfono.', body: 'La oficina puede registrar una llamada simulada desde el aviso de la aseguradora.', icon: Headset, path: '/demo/oficina', action: 'Ver el expediente' },
  { title: 'Catálogo comercial', headline: 'Alarmas y\ntelecomunicaciones.', body: 'El catálogo comercial tiene un espacio reservado en la experiencia.', icon: Shield },
  { title: 'Agente WhatsApp', headline: 'La cita empieza\ncon una conversación.', body: 'El cliente indica cuándo puede recibir al técnico. El agente propone un horario y espera la aprobación de oficina.', icon: MessageCircle, path: '/demo/whatsapp', action: 'Abrir simulador WhatsApp' },
  { title: 'Rentabilidad y mantenimiento', headline: 'Medir el trabajo\npara planificar mejor.', body: 'La rentabilidad y el mantenimiento forman parte de la evolución prevista.', icon: ChartNoAxesCombined },
  { title: 'Cierre', headline: 'Hablemos de\nla operación de DASEF.', body: 'El presupuesto se compartirá después de la reunión.', icon: CircleCheck, path: '/demo/oficina', action: 'Volver a la demostración' },
]

export const presentationSettings = {
  title: 'STIC × Grupo DASEF',
  keyboard: { previous: ['ArrowLeft', 'PageUp'], next: ['ArrowRight', 'PageDown', ' '] },
}

export const pendingViews = {
  '/demo/direccion': { title: 'Panel de dirección', description: 'Espacio reservado para indicadores, seguimiento de actividad y visión operativa.', icon: ChartNoAxesCombined },
  '/stic': { title: 'Panel de presentadores', description: 'Espacio reservado para el futuro acceso privado de presentadores.', icon: Wrench },
  '/live': { title: 'Demostración multidispositivo', description: 'Espacio reservado para sincronizar la experiencia entre dispositivos en una siguiente entrega.', icon: Radio },
}
