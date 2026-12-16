import { ClipboardList, MessageCircle, Smartphone } from 'lucide-react'
import { deadline, labels, nextStep, remainingText, type Demo } from './demo'
import { notices, slotText, workerName } from './scenarios'

export function Coordination({ state, now }: { state: Demo; now: number }) {
  const notice = notices[state.type]
  const slot = state.appointment ?? state.offer
  const message = state.messages.filter(item => item.from === 'client' || item.from === 'agent').at(-1)
  const role = state.phase === 'negotiating' ? 'chat' : state.appointment || state.phase === 'awaitGuard' ? 'field' : 'office'
  const limit = deadline(state)
  const worker = state.appointment?.worker ?? state.reservedBy ?? state.guardWorker
  return <div className="coordination" aria-label="Coordinación de la visita">
    <article data-active={role === 'office'} className="coordination-office">
      <header><ClipboardList size={20} /> Oficina {role === 'office' && <small>En foco</small>}</header>
      <span>{notice.id}</span><h2>{notice.title}</h2>
      <p>{slot ? slotText(slot) : 'Franja pendiente'}</p><strong>{labels[state.phase]}</strong>
    </article>
    <article data-active={role === 'chat'} className="coordination-phone">
      <header><MessageCircle size={20} /> WhatsApp {role === 'chat' && <small>En foco</small>}</header>
      <span>{notice.customer} · {notice.id}</span>
      <p className="coordination-message" data-sender={message?.from}>{message?.text ?? 'La conversación se inicia al aceptar el aviso en oficina.'}</p>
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
