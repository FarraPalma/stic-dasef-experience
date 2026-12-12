import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  ArrowRight, BellRing, CalendarDays, Check, CheckCheck, ChevronRight, CircleCheck, Clock3, ClipboardList, Droplets,
  MapPin, MessageCircle, Minus, Phone, Plus, RotateCcw, Send, Shield, Smartphone, UserRound, X,
} from 'lucide-react'
import { claim, days, durations, free, labels, nextWorkerStep, slotText, suggested, time, workerName, workers, type Demo, type Slot } from './demo'
import { dispatch, useDemo } from './store'

function PageTitle({ tag, title, detail, action }: { tag: string; title: string; detail: string; action?: ReactNode }) {
  return <div className="view-title"><div><p className="eyebrow">{tag}</p><h1>{title}</h1><p>{detail}</p></div>{action}</div>
}

function Status({ phase }: { phase: Demo['phase'] }) {
  return <span className={'status status-' + phase}><i />{labels[phase]}</span>
}

function ClaimDetails() {
  return <dl className="claim-details">
    <div><dt><Shield /> Origen</dt><dd>{claim.insurer}</dd></div>
    <div><dt><UserRound /> Cliente</dt><dd>{claim.customer}</dd></div>
    <div><dt><MapPin /> Dirección</dt><dd>{claim.address} · {claim.area}</dd></div>
    <div><dt><Phone /> Teléfono</dt><dd>{claim.phone}</dd></div>
  </dl>
}

function Appointment({ slot }: { slot: Slot }) {
  return <dl className="appointment">
    <div><dt><CalendarDays /> Fecha y franja</dt><dd>{slotText(slot)}</dd></div>
    <div><dt><UserRound /> Trabajador</dt><dd>{workerName(slot.worker)}</dd></div>
    <div><dt><Clock3 /> Duración</dt><dd>{slot.duration} min</dd></div>
  </dl>
}

function ModifyProposal({ slot, close }: { slot: Slot; close: () => void }) {
  const [draft, setDraft] = useState(slot)
  const [error, setError] = useState(false)
  const changedTime = draft.day !== slot.day || draft.start !== slot.start || draft.duration !== slot.duration
  function save(event: FormEvent) {
    event.preventDefault()
    if (!free(draft)) {
      setError(true)
      return
    }
    dispatch({ type: 'modify', slot: draft })
    close()
  }
  return <form className="modify" onSubmit={save} onChange={() => setError(false)}>
    <div className="form-grid">
      <div><label htmlFor="proposal-day">Día</label><select id="proposal-day" value={draft.day} onChange={event => setDraft({ ...draft, day: Number(event.target.value) as Slot['day'] })}>{days.map((day, i) => <option key={day.short} value={i}>{day.label}</option>)}</select></div>
      <div><label htmlFor="proposal-time">Hora</label><select id="proposal-time" value={draft.start} onChange={event => setDraft({ ...draft, start: Number(event.target.value) })}>{Array.from({ length: 36 }, (_, i) => 540 + i * 15).map(start => <option key={start} value={start}>{time(start)}</option>)}</select></div>
      <div><label htmlFor="proposal-worker">Trabajador</label><select id="proposal-worker" value={draft.worker} onChange={event => setDraft({ ...draft, worker: event.target.value as Slot['worker'] })}>{workers.map(worker => <option key={worker.id} value={worker.id}>{worker.name}</option>)}</select></div>
      <div><label htmlFor="proposal-duration">Duración</label><select id="proposal-duration" value={draft.duration} onChange={event => setDraft({ ...draft, duration: Number(event.target.value) })}>{durations.map(duration => <option key={duration} value={duration}>{duration} min</option>)}</select></div>
    </div>
    {error && <p className="error" role="alert">La franja se solapa con una intervención o queda fuera del horario de trabajo.</p>}
    {changedTime && <p className="muted">El cliente deberá validar la nueva franja por WhatsApp.</p>}
    <div className="actions"><button className="btn btn-primary" type="submit">{changedTime ? 'Enviar a validación' : 'Guardar cambios'}</button><button className="btn btn-light" type="button" onClick={close}>Cancelar</button></div>
  </form>
}

function OfficeActions({ state }: { state: Demo }) {
  const [editing, setEditing] = useState(false)
  if (state.phase === 'incoming') {
    const suggestion = suggested(state)
    return <>
      <div className="incoming-controls">
        <div><label id="duration-label">Duración estimada</label><div className="stepper" role="group" aria-labelledby="duration-label">
          <button className="icon-btn" aria-label="Reducir 15 minutos" disabled={state.duration === 15} onClick={() => dispatch({ type: 'duration', delta: -15 })}><Minus size={18} /></button>
          <output aria-live="polite">{state.duration} min</output>
          <button className="icon-btn" aria-label="Añadir 15 minutos" disabled={state.duration === 120} onClick={() => dispatch({ type: 'duration', delta: 15 })}><Plus size={18} /></button>
        </div></div>
        <div><label htmlFor="assignment">Asignación de trabajador</label><select id="assignment" value={state.worker} onChange={e => dispatch({ type: 'worker', worker: e.target.value as Demo['worker'] })}>
          <option value="auto">Propuesta automática</option>{workers.map(worker => <option key={worker.id} value={worker.id}>{worker.name} · {worker.role}</option>)}
        </select>{state.worker === 'auto' && suggestion && <small className="muted">Primera disponibilidad · {workerName(suggestion.worker)}</small>}</div>
      </div>
      <div className="actions">
        <button className="btn btn-primary" onClick={() => dispatch({ type: 'accept' })}><Check size={19} /> Aceptar siniestro</button>
        <button className="btn btn-light" onClick={() => dispatch({ type: 'call' })}><Phone size={17} /> Llamar</button>
        <button className="btn btn-danger" onClick={() => dispatch({ type: 'reject' })}><X size={17} /> Rechazar</button>
      </div>
      {state.calls > 0 && <p className="inline-notice" role="status">Llamada simulada a {claim.phone} · {state.calls} {state.calls === 1 ? 'intento' : 'intentos'}</p>}
    </>
  }
  if (state.phase === 'negotiating') return <div className="inline-notice">
    <MessageCircle size={21} /><div><strong>{state.offer ? 'En espera de la respuesta del cliente' : 'Conversación iniciada'}</strong>
      <p>{state.offer ? slotText(state.offer) : 'Responde como cliente para proponer una franja.'}</p></div>
    <a className="btn btn-primary" href="/demo/whatsapp">Abrir WhatsApp <ArrowRight size={17} /></a>
  </div>
  if (state.phase === 'review' && state.offer) return <div className="review">
    <h3>Propuesta acordada con el cliente</h3><Appointment slot={state.offer} />
    {editing ? <ModifyProposal slot={state.offer} close={() => setEditing(false)} /> : <div className="actions">
      <button className="btn btn-primary" onClick={() => dispatch({ type: 'approve' })}><Check size={19} /> Aprobar cita</button>
      <button className="btn btn-light" onClick={() => setEditing(true)}>Modificar</button>
      <button className="btn btn-light" onClick={() => dispatch({ type: 'return' })}>Devolver propuesta</button>
    </div>}
  </div>
  if (state.appointment) return <div className="review">
    <h3>{state.phase === 'finished' ? 'Intervención finalizada' : 'Intervención en agenda'}</h3>
    <Appointment slot={state.appointment} />
    <a className="btn btn-light" href="/demo/trabajador">Abrir agenda del trabajador <ArrowRight size={17} /></a>
  </div>
  return <p className="inline-notice">El aviso se ha rechazado.</p>
}

function Agenda({ state, worker }: { state: Demo; worker?: typeof workers[number] }) {
  return <div className="calendar">
    {(worker ? [worker] : workers).map(person => <div className="calendar-person" key={person.id}>
      <div className="person"><span className="avatar">{person.initials}</span><div><strong>{person.name}</strong><small>{person.role}</small></div></div>
      {days.map((day, i) => {
        const slots: { start: number; end: number; booked: boolean }[] = person.busy
          .filter(([date]) => date === i).map(([, start, end]) => ({ start, end, booked: false }))
        const appointment = state.appointment
        if (appointment?.worker === person.id && appointment.day === i) slots.push({ start: appointment.start, end: appointment.start + appointment.duration, booked: true })
        return <div className="calendar-day" key={day.short}><span>{day.short}</span><div>
          {slots.sort((a, b) => a.start - b.start).map(({ start, end, booked }) =>
            <span className={'slot ' + (booked ? 'booked' : '')} key={start}>{time(start)}–{time(end)}{booked ? ' · ' + claim.id : ' · Ocupado'}</span>)}
        </div></div>
      })}
    </div>)}
  </div>
}

function Progress({ state }: { state: Demo }) {
  const steps = [
    { icon: BellRing, title: 'Aviso recibido', text: claim.insurer },
    { icon: MessageCircle, title: 'Coordinar visita', text: 'Agente WhatsApp' },
    { icon: CalendarDays, title: 'Aprobar cita', text: 'Responsable de oficina' },
    { icon: Smartphone, title: 'Realizar intervención', text: 'Equipo de campo' },
  ]
  const stage = state.phase === 'incoming' || state.phase === 'rejected' ? 0 : state.phase === 'negotiating' ? 1 : state.phase === 'review' ? 2 : state.phase === 'finished' ? 4 : 3
  return <section className="panel side-panel"><h2>Seguimiento</h2>
    <ol className="timeline">{steps.map(({ icon: Icon, title, text }, i) => <li key={title} className={i === stage ? 'current' : i < stage ? 'complete' : ''} aria-current={i === stage ? 'step' : undefined}>
      <span>{i < stage ? <Check size={16} /> : <Icon size={16} />}</span><div><strong>{title}</strong><small>{text}</small></div>
    </li>)}</ol>
    {state.calls > 0 && state.phase !== 'incoming' && <p className="muted">Llamadas simuladas · {state.calls}</p>}
  </section>
}

export function Office() {
  const state = useDemo()
  const reset = useRef<HTMLDialogElement>(null)
  return <main className="shell workspace">
    <PageTitle tag="Oficina / Operaciones" title="Centro de operaciones" detail="Gestiona el aviso desde la entrada hasta el cierre."
      action={<button className="btn btn-light" onClick={() => reset.current?.showModal()}><RotateCcw size={17} /> Reiniciar demo</button>} />
    <dialog ref={reset} className="reset-dialog"><form method="dialog"><h2>Reiniciar demostración</h2><p>Se borrará el avance del expediente de prueba en este navegador.</p><div className="actions"><button className="btn btn-light" autoFocus>Cancelar</button><button className="btn btn-primary" onClick={() => dispatch({ type: 'reset' })}>Reiniciar</button></div></form></dialog>
    <div className="office-grid">
      <section className="panel claim-panel" aria-labelledby="claim-heading">
        <div className="panel-top"><span className="eyebrow"><ClipboardList size={15} /> {claim.id}</span><Status phase={state.phase} /></div>
        <div className="claim-heading"><span className="tile-icon"><Droplets size={23} /></span><div><h2 id="claim-heading">{claim.title}</h2><p>Aviso de aseguradora</p></div></div>
        <ClaimDetails /><p className="claim-description">{claim.description}</p>
        <OfficeActions key={state.phase} state={state} />
      </section>
      <Progress state={state} />
      <section className="panel side-panel office-agenda"><div className="panel-heading"><CalendarDays size={21} /><div><h2>Agenda operativa</h2><p>Franjas ocupadas · diciembre de 2026</p></div></div><Agenda state={state} /></section>
    </div>
  </main>
}

function MessageList({ state, worker }: { state: Demo; worker: boolean }) {
  const bottom = useRef<HTMLDivElement>(null)
  const messages = state.messages.filter(message => worker === (message.from === 'worker'))
  useEffect(() => {
    const pane = bottom.current?.parentElement
    if (pane) pane.scrollTop = pane.scrollHeight
  }, [state.messages, worker])
  return <div className="chat-log" role="log" aria-label="Mensajes">
    {!messages.length && <div className="chat-empty"><MessageCircle size={28} /><p>{worker ? 'El trabajador recibirá un aviso cuando oficina confirme la cita.' : 'La conversación se inicia al aceptar el aviso en oficina.'}</p></div>}
    {messages.map((message, i) => <div key={i} className={'bubble ' + (message.from === 'client' ? 'client' : 'agent')}>
      <strong>{message.from === 'client' ? claim.customer : 'Asistente DASEF'}</strong><p>{message.text}</p>
      <CheckCheck size={15} aria-hidden="true" />
    </div>)}
    <div ref={bottom} />
  </div>
}

export function WhatsApp() {
  const state = useDemo()
  const [recipient, setRecipient] = useState<'client' | 'worker'>('client')
  const [reply, setReply] = useState('')
  const chatOpen = state.phase === 'negotiating' && recipient === 'client'
  const slot = state.appointment ?? state.offer
  function send(text: string) {
    dispatch({ type: 'reply', text })
    setReply('')
  }
  return <main className="shell workspace">
    <PageTitle tag="Comunicación / Simulador" title="WhatsApp" detail="Interpreta al cliente y sigue la coordinación de la visita." action={<Status phase={state.phase} />} />
    <div className="office-grid message-grid">
      <section className="panel chat" aria-label="Simulador de conversación">
        <div className="chat-head"><span className="tile-icon"><MessageCircle /></span><div><h2>{recipient === 'client' ? claim.customer : state.appointment ? workerName(state.appointment.worker) : 'Trabajador asignado'}</h2><small>{recipient === 'client' ? 'Cliente · ' + claim.phone : 'Avisos de intervención'}</small></div></div>
        <div className="segmented" aria-label="Conversaciones"><button type="button" aria-pressed={recipient === 'client'} onClick={() => setRecipient('client')}>Cliente</button><button type="button" aria-pressed={recipient === 'worker'} onClick={() => setRecipient('worker')}>Trabajador</button></div>
        <MessageList state={state} worker={recipient === 'worker'} />
        {chatOpen && <div className="chat-controls">
          <div className="samples">{(state.offer ? ['Sí, me viene bien.', 'Mejor el martes de 12 a 14.'] : ['Puedo el lunes por la tarde.', 'El martes de 10 a 12.']).map(text => <button type="button" key={text} onClick={() => send(text)}>{text}</button>)}</div>
          <form onSubmit={event => { event.preventDefault(); send(reply) }}><label className="sr-only" htmlFor="reply">Mensaje como cliente</label><input id="reply" autoComplete="off" maxLength={240} placeholder="Escribe como cliente…" value={reply} onChange={event => setReply(event.target.value)} />
            <button type="submit" className="icon-btn send-btn" aria-label="Enviar mensaje" disabled={!reply.trim()}><Send size={18} /></button></form>
        </div>}
      </section>
      <section className="panel side-panel chat-summary"><div className="panel-heading"><Shield size={22} /><div><h2>Expediente vinculado</h2><p>{claim.id}</p></div></div>
        <h3>{claim.title}</h3>
        <p>{state.phase === 'review' ? 'El cliente ha validado la franja. El responsable puede revisar la propuesta en oficina.' : 'La oficina aprueba la cita antes de que el agente envíe las confirmaciones.'}</p>
        {slot && <Appointment slot={slot} />}
        <a className="btn btn-light" href="/demo/oficina">{state.phase === 'review' ? 'Revisar propuesta en oficina' : 'Abrir expediente en oficina'} <ChevronRight size={17} /></a>
      </section>
    </div>
  </main>
}

export function Worker() {
  const state = useDemo()
  const slot = state.appointment
  const [selected, setSelected] = useState<typeof workers[number]['id']>(() => slot?.worker ?? workers[0].id)
  useEffect(() => { if (slot) setSelected(slot.worker) }, [slot?.worker]) // Sigue al técnico asignado al entrar una cita.
  const worker = workers.find(person => person.id === selected)!
  const assigned = slot?.worker === selected
  const next = nextWorkerStep[state.phase as keyof typeof nextWorkerStep]
  return <main className="shell workspace">
    <PageTitle tag="Equipo de campo / Agenda" title="App del trabajador" detail="Consulta tu jornada y registra el avance de las visitas."
      action={<label className="worker-select"><UserRound size={17} /><span className="sr-only">Trabajador</span><select value={selected} onChange={e => setSelected(e.target.value as typeof selected)}>{workers.map(person => <option value={person.id} key={person.id}>{person.name}</option>)}</select></label>} />
    <div className="office-grid worker-grid">
      <section className="panel claim-panel"><div className="panel-top"><span className="eyebrow"><Smartphone size={16} /> Intervenciones</span>{assigned && <Status phase={state.phase} />}</div>
        {assigned && slot ? <>
          <div className="claim-heading"><span className="tile-icon"><Droplets size={23} /></span><div><h2>{claim.title}</h2><p>{claim.id} · {claim.customer}</p></div></div>
          <Appointment slot={slot} />
          <p className="worker-address"><MapPin size={19} /> {claim.address} · {claim.area}</p>
          <p className="claim-description">{claim.description}</p>
          {next && <button className="btn btn-primary worker-action" onClick={() => dispatch({ type: 'advance' })}>{next.label} <ArrowRight size={18} /></button>}
          {state.phase === 'finished' && <div className="inline-notice" role="status"><CircleCheck size={20} /> Oficina ya tiene el estado actualizado.</div>}
        </> : <div className="worker-empty"><CalendarDays size={34} /><h2>Sin nuevas intervenciones</h2><p>La visita aparecerá aquí cuando oficina confirme la cita para {worker.name}.</p></div>}
      </section>
      <section className="panel side-panel"><div className="panel-heading"><CalendarDays size={22} /><div><h2>Mi agenda</h2><p>Diciembre de 2026</p></div></div><Agenda state={state} worker={worker} /></section>
    </div>
  </main>
}
