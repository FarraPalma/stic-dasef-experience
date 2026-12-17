import { ClipboardList, MessageCircle, Smartphone } from 'lucide-react'
import { deadline, labels, nextStep, remainingText, type Demo } from './demo'
import { activeAssignee } from './field'
import { notices, slotText, workerName } from './scenarios'

export function Coordination({ state, now, example }: { state: Demo; now: number; example?: boolean }) {
  const notice = notices[state.type]
  const slot = state.appointment ?? state.offer
  const conversation = state.messages.filter(item => item.from === 'client' || item.from === 'agent')
  const message = conversation.filter(item => item.from === 'client').at(-1) ?? conversation.at(-1)
  const worker = activeAssignee(state)
  const role = state.phase === 'negotiating' ? 'chat' : worker && state.appointment ? 'field' : 'office'
  const limit = deadline(state)
  return <div className="coordination" aria-label="Coordinación de la visita">
    <article data-active={role === 'office'} className="coordination-office">
      <header><ClipboardList size={20} /> Oficina {role === 'office' && <small>En foco</small>}</header>
      <span>{notice.id}{example ? ' · Ejemplo' : ''}</span><h2>{notice.title}</h2>
      <p>{slot ? slotText(slot) : 'Franja pendiente'}</p><strong>{labels[state.phase]}</strong>
    </article>
    <article data-active={role === 'chat'} className="coordination-phone">
      <header><MessageCircle size={20} /> WhatsApp {role === 'chat' && <small>En foco</small>}</header>
      <span>{notice.customer} · {notice.id}</span>
      <p className="coordination-message" data-sender={message?.from}><strong>{message?.from === 'client' ? notice.customer : 'Asistente DASEF'}</strong><br />
      {message && message.text.length > 115 ? slot ? slotText(slot) : 'Consulta la conversación completa en el simulador.' : message?.text ?? 'Aún no se ha enviado ningún mensaje.'}</p>
      {role === 'chat' && <strong>{state.offer ? 'Respuesta a la propuesta' : 'Disponibilidad del cliente'}</strong>}
    </article>
    <article data-active={role === 'field'} className="coordination-phone">
      <header><Smartphone size={20} /> Trabajador {role === 'field' && <small>En foco</small>}</header>
      <span>{worker ? workerName(worker) + ' · ' : ''}{notice.id}</span>
      <p>{notice.address}</p>
      {limit !== undefined && <p>{state.arrivedAt ? 'Llegada registrada' : 'Plazo · ' + remainingText(limit - now)}</p>}
      <strong>{nextStep(state)?.label ?? (state.phase === 'pendingClose' ? 'Completar parte' : labels[state.phase])}</strong>
    </article>
  </div>
}
