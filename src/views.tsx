import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  ArrowRight, BellRing, CalendarDays, Check, CheckCheck, ChevronRight, CircleCheck, Clock3, ClipboardList, Droplets,
  MapPin, MessageCircle, Minus, Phone, Plus, RotateCcw, Send, Shield, Smartphone, UserRound,
} from 'lucide-react'
import { LiveMap, RoutePreview } from './live'
import { Report, ReportForm } from './reports'
import { Timings } from './timing'
import { approach, canClaim, canSeeJob } from './field'
import { canConfigureGuard, deadline, labels, nextStep, remainingText, serviceRisk, suggested, virtualClock, type Action, type Demo, type Workspace } from './demo'
import { calendar, free, planValid, routeLeg, simTime, startOf } from './planning'
import {
  appointmentDays, dayMinutes, days, directHistory, durations, guardCalendar, isPriority, notices, noticeTypes, priorities, shift, slotText, time, workerName, workers,
  type GuardSettings, type NoticeType, type Slot, type WorkerId,
} from './scenarios'
import { caseAction, dispatch, useClock, useDemo } from './store'
import { SectionNav, TaskDashboard, useSection } from './tasks'
import { FleetPanel } from './fleet'

function PageTitle({ title, detail, action }: { title: string; detail: string; action?: ReactNode }) {
  return <div className="view-title"><div><h1>{title}</h1><p>{detail}</p></div>{action}</div>
}

function Status({ state }: { state: Demo }) {
  const title = state.phase === 'confirmed' && isPriority(state.type) ? state.type === 'guard' ? 'Guardia aceptada' : 'Asignación aprobada' : labels[state.phase]
  return <span className={'status status-' + state.phase}><i />{title}</span>
}

function TypeTag({ type }: { type: NoticeType }) {
  return <span className={'notice-tag notice-' + type}>{noticeTypes[type]}</span>
}

export function ClaimDetails({ type }: { type: NoticeType }) {
  const notice = notices[type]
  return <dl className="claim-details">
    <div><dt><Shield /> Procedencia</dt><dd>{notice.origin}</dd></div>
    <div><dt><UserRound /> Cliente</dt><dd>{notice.customer}</dd></div>
    <div><dt><MapPin /> Dirección</dt><dd>{notice.address} · {notice.area}</dd></div>
    <div><dt><Phone /> Teléfono</dt><dd>{notice.phone}</dd></div>
  </dl>
}

function Appointment({ slot, arrival }: { slot: Slot; arrival?: boolean }) {
  return <dl className="appointment">
    <div><dt><CalendarDays /> {arrival ? 'Llegada prevista · hora simulada' : 'Fecha y franja'}</dt><dd>{arrival ? days[slot.day].short + ' · ' + time(slot.start) : slotText(slot)}</dd></div>
    <div><dt><UserRound /> Trabajador</dt><dd>{workerName(slot.worker)}</dd></div>
    <div><dt><Clock3 /> Duración del trabajo</dt><dd>{slot.duration} min</dd></div>
  </dl>
}

export function Deadline({ state, workspace, now, compact }: { state: Demo; workspace: Workspace; now: number; compact?: boolean }) {
  const type = state.type
  if (!isPriority(type)) return null
  const by = deadline(state)!
  const arrived = state.arrivedAt
  const outcome = arrived !== undefined ? arrived <= by ? 'Plazo cumplido' : 'Llegada fuera de plazo' : state.closedAt !== undefined ? 'Cerrado sin llegada' : now >= by ? 'Plazo vencido' : undefined
  const risk = serviceRisk(state, workspace, now)
  if (compact) return <><span className="row-clock">{outcome ?? remainingText(by - now)}</span>{risk && <span className="risk">En riesgo</span>}</>
  return <div className={'deadline-box notice-' + type}>
    <Clock3 size={21} />
    <div><strong>{type === 'guard' ? 'Plazo máximo de llegada' : 'Plazo máximo de atención'} · {priorities[type] / 60} h</strong>
    <small>Desde recepción{type === 'urgent' ? ' · criterio provisional' : ' · guardia simulada'}. {arrived === undefined
      ? 'Reloj del escenario: ' + virtualClock(simTime(state, state.closedAt ?? now))
      : 'Llegada registrada a las ' + virtualClock(simTime(state, arrived)) + ' · ' + remainingText(arrived - state.receivedAt) + ' desde recepción'}.</small></div>
    {outcome ? <strong>{outcome}</strong> : <time aria-label="Tiempo restante">{remainingText(by - now)}</time>}
    {risk && <span className="risk">Riesgo de incumplimiento</span>}
  </div>
}

function ModifyProposal({ slot, workspace, state, close }: { slot: Slot; workspace: Workspace; state: Demo; close: () => void }) {
  const [draft, setDraft] = useState(slot)
  const [error, setError] = useState(false)
  const changedTime = draft.day !== slot.day || draft.start !== slot.start || draft.duration !== slot.duration
  function save(event: FormEvent) {
    event.preventDefault()
    if (!free(draft, workspace, state.type)) {
      setError(true)
      return
    }
    caseAction(state.type, { type: 'modify', slot: draft })
    close()
  }
  return <form className="modify" onSubmit={save} onChange={() => setError(false)}>
    <div className="form-grid">
      <div><label htmlFor="proposal-day">Día</label><select id="proposal-day" value={draft.day} onChange={event => setDraft({ ...draft, day: Number(event.target.value) as Slot['day'] })}>{appointmentDays.map((day, i) => <option key={day.short} value={i}>{day.label}</option>)}</select></div>
      <div><label htmlFor="proposal-time">Hora</label><select id="proposal-time" value={draft.start} onChange={event => setDraft({ ...draft, start: Number(event.target.value) })}>{Array.from({ length: (shift.until - shift.from) / 15 }, (_, i) => shift.from + i * 15).map(start => <option key={start} value={start}>{time(start)}</option>)}</select></div>
      <div><label htmlFor="proposal-worker">Trabajador</label><select id="proposal-worker" value={draft.worker} onChange={event => setDraft({ ...draft, worker: event.target.value as WorkerId })}>{workers.map(worker => <option key={worker.id} value={worker.id}>{worker.name}</option>)}</select></div>
      <div><label htmlFor="proposal-duration">Duración</label><select id="proposal-duration" value={draft.duration} onChange={event => setDraft({ ...draft, duration: Number(event.target.value) })}>{durations.map(duration => <option key={duration} value={duration}>{duration} min</option>)}</select></div>
    </div>
    {error && <p className="error" role="alert">{state.type === 'diy'
      ? 'La franja no encaja en el horario, la agenda o el recorrido del trabajador.'
      : 'La franja se solapa con una intervención o queda fuera del horario de trabajo.'}</p>}
    {changedTime && <p className="muted">El cliente deberá validar la nueva franja por WhatsApp.</p>}
    <div className="actions"><button className="btn btn-primary" type="submit">{changedTime ? 'Enviar a validación' : 'Guardar cambios'}</button><button className="btn btn-light" type="button" onClick={close}>Cancelar</button></div>
  </form>
}

function Assignment({ state, workspace, now, send }: { state: Demo; workspace: Workspace; now: number; send: (action: Action) => void }) {
  const suggestion = state.phase === 'incoming' && state.worker === 'auto' ? suggested(state, workspace, now) : undefined
  return <div><label htmlFor="assignment">Selección de trabajador</label><select id="assignment" value={state.worker} onChange={event => send({ type: 'worker', worker: event.target.value as Demo['worker'] })}>
    <option value="auto">Propuesta automática</option>{workers.map(worker => <option key={worker.id} value={worker.id}>{worker.name} · {worker.role}</option>)}
  </select>{suggestion && <small className="muted">{state.type === 'diy' ? 'Propuesta por proximidad' : 'Primera disponibilidad'} · {workerName(suggestion.worker)}</small>}</div>
}

function PriorityActions({ state, workspace, now, send, openField }: { state: Demo; workspace: Workspace; now: number; send: (action: Action) => void; openField?: () => void }) {
  const plan = state.plan
  if (state.type === 'guard') {
    if (state.phase === 'awaitGuard') return <div className="review">
      <h3>Aviso enviado a {workerName(state.guardWorker!)}</h3>
      <p>Tiempo para responder · <strong>{remainingText(state.responseBy! - now)}</strong></p>
      <div className="actions">{openField ? <button className="btn btn-primary" onClick={openField}>Abrir app del trabajador <ArrowRight size={17} /></button> : <a className="btn btn-primary" href="/demo/trabajador">Abrir app del trabajador <ArrowRight size={17} /></a>}
        <button className="btn btn-light" onClick={() => send({ type: 'simulateTimeout' })}>Simular falta de respuesta</button></div>
    </div>
    return <div className="review"><h3>Escalado excepcional al responsable</h3>
      <p>Se requiere cobertura de guardia.</p>
      {now < deadline(state)! && <button className="btn btn-light" onClick={() => send({ type: 'retry' })}>Reintentar cobertura</button>}
    </div>
  }
  const canApprove = state.phase === 'review' && planValid(state, workspace, now)
  return <div className="review">
    <h3>{plan ? 'Propuesta de aprobación prioritaria' : 'Aviso escalado a oficina'}</h3>
    {plan ? <>
      <Appointment slot={plan.slot} arrival />
      <p className="muted priority-controls">Desplazamiento estimado · {plan.travel} min · Salida prevista {virtualClock(startOf(plan.slot) - plan.travel)} · {notices[state.type].skill}</p>
      {plan.move && <p className="inline-notice">Al aprobar, {plan.move.id} se traslada a las {time(plan.move.to.start)}.</p>}
      {state.history.at(-1)?.text === 'La mejor opción disponible mantiene la agenda actual.' && <p className="muted">{state.history.at(-1)?.text}</p>}
      {!canApprove && <p className="risk">La propuesta ha perdido su margen. Recalcula antes de aprobar.</p>}
    </> : <p className="risk">Sin cobertura confirmada dentro del plazo.</p>}
    {state.type === 'urgent' && <div className="priority-controls"><Assignment state={state} workspace={workspace} now={now} send={send} /></div>}
    <div className="actions">
      {plan && <button className="btn btn-primary" disabled={!canApprove} onClick={() => send({ type: 'approve' })}><Check size={19} /> Aprobar asignación</button>}
      <button className="btn btn-light" onClick={() => send({ type: 'retry' })}>Recalcular propuesta</button>
      {state.type === 'urgent' && <button className="btn btn-light" onClick={() => send({ type: 'reorganize' })}>Buscar opción reorganizando agenda</button>}
      {plan && <button className="btn btn-light" onClick={() => send({ type: 'return' })}>Devolver propuesta</button>}
    </div>
  </div>
}

function ConfirmReject({ label, confirm }: { label: string; confirm: () => void }) {
  const [asked, setAsked] = useState(false)
  return asked ? <span className="inline-confirm" role="alert"><span>¿Quieres {label.toLowerCase()}?</span><button className="btn btn-danger" onClick={confirm}>Confirmar rechazo</button><button className="btn btn-light" onClick={() => setAsked(false)}>Cancelar</button></span> : <button className="btn btn-light" onClick={() => setAsked(true)}>{label}</button>
}

export function OfficeActions({ state, workspace, now, openRole }: { state: Demo; workspace: Workspace; now: number; openRole?: (role: 'chat' | 'field') => void }) {
  const [editing, setEditing] = useState(false)
  const send = (action: Action) => caseAction(state.type, action)
  const priority = isPriority(state.type)
  if (state.phase === 'incoming') return <>
    <div className="incoming-controls">
      <div><label id="duration-label">Duración estimada del trabajo</label><div className="stepper" role="group" aria-labelledby="duration-label">
        <button className="icon-btn" aria-label="Reducir 15 minutos" disabled={state.duration === 15} onClick={() => send({ type: 'duration', delta: -15 })}><Minus size={18} /></button>
        <output aria-live="polite">{state.duration} min</output>
        <button className="icon-btn" aria-label="Añadir 15 minutos" disabled={state.duration === 120} onClick={() => send({ type: 'duration', delta: 15 })}><Plus size={18} /></button>
      </div></div>
      <Assignment state={state} workspace={workspace} now={now} send={send} />
    </div>
    <div className="actions">
      <button className="btn btn-primary" onClick={() => send({ type: 'accept' })}><Check size={19} /> Aceptar aviso</button>
      <button className="btn btn-light" onClick={() => send({ type: 'call' })}><Phone size={17} /> Llamar</button>
      <ConfirmReject label="Rechazar" confirm={() => send({ type: 'reject' })} />
    </div>
    {state.calls > 0 && <p className="inline-notice" role="status">Llamada simulada a {notices[state.type].phone} · {state.calls} {state.calls === 1 ? 'intento' : 'intentos'}</p>}
  </>
  if (state.phase === 'negotiating') return <div className="inline-notice">
    <MessageCircle size={21} /><div><strong>{state.offer ? 'En espera de la respuesta del cliente' : 'Conversación iniciada'}</strong>
      <p>{state.offer ? slotText(state.offer) : 'Responde como cliente para proponer una franja.'}</p></div>
    {openRole ? <button className="btn btn-primary" onClick={() => openRole('chat')}>Abrir WhatsApp <ArrowRight size={17} /></button> : <a className="btn btn-primary" href={'/demo/whatsapp?aviso=' + state.type}>Abrir WhatsApp <ArrowRight size={17} /></a>}
  </div>
  if (priority && ['routing', 'awaitGuard', 'review'].includes(state.phase)) return <PriorityActions state={state} workspace={workspace} now={now} send={send} openField={openRole && (() => openRole('field'))} />
  if (state.phase === 'review' && state.offer) {
    const canApprove = free(state.offer, workspace, state.type)
    return <div className="review">
      <h3>Propuesta acordada con el cliente</h3><Appointment slot={state.offer} />
      {!canApprove && <p className="risk">La franja ya está ocupada. Modifica o devuelve la propuesta.</p>}
      {editing ? <ModifyProposal slot={state.offer} workspace={workspace} state={state} close={() => setEditing(false)} /> : <div className="actions">
        <button className="btn btn-primary" disabled={!canApprove} onClick={() => send({ type: 'approve' })}><Check size={19} /> Aprobar cita</button>
        <button className="btn btn-light" onClick={() => setEditing(true)}>Modificar</button>
        <button className="btn btn-light" onClick={() => send({ type: 'return' })}>Devolver propuesta</button>
      </div>}
    </div>
  }
  if (state.appointment) return <div className="review">
    <h3>{state.phase === 'finished' ? 'Intervención finalizada' : 'Intervención en agenda'}</h3>
    <Appointment slot={state.appointment} arrival={priority} />
    {openRole ? <button className="btn btn-light" onClick={() => openRole('field')}>Abrir intervención del trabajador <ArrowRight size={17} /></button> : <a className="btn btn-light" href="/demo/trabajador">Abrir agenda del trabajador <ArrowRight size={17} /></a>}
  </div>
  return <p className="inline-notice">El aviso se ha rechazado.</p>
}

export function Agenda({ workspace, worker }: { workspace: Workspace; worker?: WorkerId }) {
  const line = calendar(workspace)
  const booked = new Map(Object.values(workspace.cases).filter(item => item.appointment).map(item => [notices[item.type].id, item.type]))
  const moved = new Set(Object.values(workspace.cases).flatMap(item => item.appointment && item.plan?.move ? [item.plan.move.id] : []))
  return <div><div className="muted">{Object.values(workspace.cases).filter(item => item.reservedBy && !item.appointment && (!worker || item.reservedBy === worker)).map(item =>
    <p key={item.type}>{notices[item.type].id} · Reserva de {workerName(item.reservedBy!)} · Cita pendiente de aprobación</p>)}</div><div className="calendar">
    {workers.filter(person => !worker || person.id === worker).map(person => <div className="calendar-person" key={person.id}>
      <div className="person"><span className="avatar">{person.initials}</span><div><strong>{person.name}</strong><small>{person.role}</small></div></div>
      {days.filter((_, i) => i < 2 || line.some(slot => slot.day === i && slot.worker === person.id)).map((day, i) => {
        const slots = line.filter(slot => slot.worker === person.id && slot.day === i).sort((a, b) => a.start - b.start)
        return <div className="calendar-day" key={day.short}><span>{day.short}</span><div>
          {slots.map(slot => <span className={'slot ' + (booked.has(slot.id) ? 'booked' : '')} key={slot.id}>
            {time(slot.start)}–{virtualClock(slot.start + slot.duration)}{slot.start + slot.duration >= dayMinutes && ' (+1 día)'} · {slot.id}{moved.has(slot.id) ? ' · Reprogramado' : ''} · {slot.area}
          </span>)}
        </div></div>
      })}
    </div>)}
  </div></div>
}

export function RouteComparison({ state, workspace }: { state: Demo; workspace: Workspace }) {
  const slot = state.appointment ?? state.offer
  if (!slot || !state.conventional) return null
  const routes = [state.conventional, slot].map(item => ({ ...routeLeg(item, workspace), slot: item }))
  const saving = routes[0].extra - routes[1].extra
  const max = Math.max(...routes.map(route => route.extra), 1)
  return <section className="route-comparison" aria-label="Comparativa de recorridos">
    <h3>Recorrido convencional y por proximidad</h3>
    <p className="muted">Desvío sobre la jornada ya planificada · distancias ficticias.</p>
    <div className="route-pair">{routes.map((route, i) => <div className="route-card" key={i}>
      <strong>{i === 0 ? 'Convencional · primer hueco' : state.history.some(event => event.text === 'Oficina modificó la propuesta.') ? 'Propuesta de oficina' : 'Optimizado · por proximidad'}</strong>
      <small>{workerName(route.slot.worker)} · {days[route.slot.day].short} {time(route.slot.start)}</small>
      <div className="route-steps">{route.from} <ArrowRight size={13} /> Cabanyal <ArrowRight size={13} /> {route.to}</div>
      <small>{route.fromKm} km hasta el aviso · {route.toKm} km a la siguiente parada</small>
      <div className="route-bar" aria-hidden="true"><span style={{ width: route.extra / max * 100 + '%' }} /></div>
      <strong>{route.extra} km adicionales</strong>
    </div>)}</div>
    <p className="muted">{saving > 0 ? 'Ahorro estimado · ' + saving + ' km' : saving < 0 ? 'Desvío adicional respecto al primer hueco · ' + -saving + ' km' : 'Ambas opciones añaden la misma distancia.'}</p>
  </section>
}

export function GuardConfig({ settings, state }: { settings: GuardSettings; state: Demo }) {
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState(false)
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const minute = (key: string) => {
      const [hour, mins] = String(fields.get(key)).split(':').map(Number)
      return hour * 60 + mins
    }
    const start = minute('start')
    const end = minute('end')
    if (start === end) {
      setError(true)
      return
    }
    dispatch({ type: 'settings', settings: { ...settings, start, end,
      responseMinutes: Number(fields.get('response')), riskMinutes: Number(fields.get('risk')),
      primary: fields.get('primary') as WorkerId, nextPrimary: fields.get('nextPrimary') as WorkerId,
      receiptDay: Number(fields.get('receiptDay')) as GuardSettings['receiptDay'], backup: fields.has('backup'),
    } })
    setSaved(true)
  }
  return <details className="guard-config">
    <summary>Calendario y escalado de guardia</summary>
    <ul className="muted">{guardCalendar(settings).map(turn => <li key={turn.date.short}>
      {turn.date.label} · {time(turn.start)}–{time(turn.end)}{turn.end < turn.start && ' (+1 día)'} · {workerName(turn.primary)}
      {settings.backup && ' · Relevo excepcional: ' + workerName(turn.backup)}
    </li>)}</ul>
    <p className="muted">Turnos simulados. Escalado a los {settings.responseMinutes} min sin respuesta o con {settings.riskMinutes} min de margen.</p>
    {canConfigureGuard(state) && <form onSubmit={save} onChange={() => { setSaved(false); setError(false) }}>
      <div className="form-grid">
        <div><label htmlFor="guard-start">Inicio de guardia</label><input id="guard-start" type="time" name="start" defaultValue={time(settings.start)} required /></div>
        <div><label htmlFor="guard-end">Fin de guardia</label><input id="guard-end" type="time" name="end" defaultValue={time(settings.end)} required /></div>
        <div><label htmlFor="guard-response">Minutos para responder</label><input id="guard-response" type="number" name="response" min={1} max={60} defaultValue={settings.responseMinutes} required /></div>
        <div><label htmlFor="guard-primary">Titular del lunes</label><select id="guard-primary" name="primary" defaultValue={settings.primary}>{workers.map(worker => <option key={worker.id} value={worker.id}>{worker.name}</option>)}</select></div>
        <div><label htmlFor="guard-next">Titular del martes</label><select id="guard-next" name="nextPrimary" defaultValue={settings.nextPrimary}>{workers.map(worker => <option key={worker.id} value={worker.id}>{worker.name}</option>)}</select></div>
        <div><label htmlFor="guard-date">Turno del aviso simulado</label><select id="guard-date" name="receiptDay" defaultValue={settings.receiptDay}>{appointmentDays.map((day, i) => <option key={day.short} value={i}>{day.label}</option>)}</select></div>
        <div><label htmlFor="guard-risk">Margen de riesgo (min)</label><input id="guard-risk" type="number" name="risk" min={5} max={120} defaultValue={settings.riskMinutes} required /></div>
      </div>
      <label className="guard-backup"><input type="checkbox" name="backup" defaultChecked={settings.backup} /> Autorizar relevo excepcional</label>
      <div className="actions"><button className="btn btn-light">Aplicar y simular nuevo aviso</button>{saved && <span role="status" className="muted">Configuración enviada.</span>}</div>
      {error && <p className="error" role="alert">El inicio y el fin de guardia deben ser distintos.</p>}
    </form>}
  </details>
}

const historyTime = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Europe/Madrid' })

export function Progress({ state }: { state: Demo }) {
  const priority = isPriority(state.type)
  const steps = [
    { icon: BellRing, title: 'Aviso recibido', text: notices[state.type].origin },
    { icon: MessageCircle, title: priority ? 'Coordinar cobertura' : 'Coordinar visita', text: 'Agente WhatsApp' },
    { icon: CalendarDays, title: state.type === 'guard' ? 'Aceptar guardia' : priority ? 'Aprobar asignación' : 'Aprobar cita',
      text: state.type === 'guard' ? 'Titular autorizado por turno' : 'Responsable de oficina' },
    { icon: Smartphone, title: 'Realizar intervención', text: 'Equipo de campo' },
  ]
  const stage = state.phase === 'incoming' || state.phase === 'rejected' ? 0 : ['negotiating', 'awaitGuard', 'routing'].includes(state.phase) ? 1 : state.phase === 'review' ? 2 : state.phase === 'finished' ? 4 : 3
  return <section className="panel side-panel"><h2>Seguimiento</h2>
    <ol className="timeline">{steps.map(({ icon: Icon, title, text }, i) => <li key={title} className={i === stage ? 'current' : i < stage ? 'complete' : ''} aria-current={i === stage ? 'step' : undefined}>
      <span>{i < stage ? <Check size={16} /> : <Icon size={16} />}</span><div><strong>{title}</strong><small>{text}</small></div>
    </li>)}</ol>
    <section className="notice-history"><h3>Historial de acciones</h3><ol>
      {[...state.history].reverse().map(({ at, text }, i) => <li key={i}><time dateTime={new Date(at).toISOString()}>{historyTime.format(at)}</time> · {text}</li>)}
    </ol></section>
  </section>
}


export function Office() {
  const workspace = useDemo()
  const state = workspace.cases[workspace.active]
  const notice = notices[state.type]
  const now = useClock()
  const reset = useRef<HTMLDialogElement>(null)
  const details = useRef<HTMLElement>(null)
  const query = new URLSearchParams(location.search).get('aviso')
  const [detailOpen, setDetailOpen] = useState(Boolean(query && query in notices))
  const [section, setSection] = useSection('pendientes', ['pendientes', 'mapa', 'agenda', 'flota', 'ajustes'])
  useEffect(() => { if (query && query in notices) dispatch({ type: 'select', notice: query as NoticeType }) }, [query])
  function openNotice() { setDetailOpen(true); requestAnimationFrame(() => details.current?.scrollIntoView({ block: 'start' })) }
  return <main className="shell workspace distilled-office">
    <PageTitle title="Oficina" detail="Lo que necesita atención, primero." />
    <SectionNav label="Secciones de oficina" value={section} change={setSection} items={[{id:'pendientes',label:'Pendientes'},{id:'mapa',label:'Mapa'},{id:'agenda',label:'Agenda'},{id:'flota',label:'Flota'},{id:'ajustes',label:'Más opciones'}]} />
    <dialog ref={reset} className="reset-dialog"><form method="dialog"><h2>Reiniciar demostración</h2><p>Se reiniciarán los cinco avisos y sus relojes en este navegador.</p><div className="actions"><button className="btn btn-light" autoFocus>Cancelar</button><button className="btn btn-primary" onClick={() => dispatch({ type: 'reset' })}>Reiniciar</button></div></form></dialog>
    <div className="task-pane" hidden={section !== 'pendientes'}>
      {detailOpen && <button className="text-link back-to-tasks" onClick={() => setDetailOpen(false)}>Volver a pendientes</button>}
      <div className={detailOpen ? 'operations-desk' : 'task-home'}>
        <TaskDashboard compact={detailOpen} onSelect={openNotice} />
        <div className="office-grid" hidden={!detailOpen}>
      <section ref={details} className={'panel claim-panel notice-panel notice-' + state.type} aria-labelledby="claim-heading">
        <div className="panel-top"><span className="eyebrow"><ClipboardList size={15} /> {notice.id}</span><Status state={state} /></div>
        <div className="claim-heading"><span className="tile-icon"><Droplets size={23} /></span><div><h2 id="claim-heading">{notice.title}</h2><TypeTag type={state.type} /></div></div>
        <Deadline state={state} workspace={workspace} now={now} />
        <p className="case-contact">{notice.customer} · {notice.phone}</p><p>{notice.address} · {notice.area}</p>
        {state.type === 'direct' && <details className="direct-history"><summary>Historial de cliente propio</summary><ul>{directHistory.map(item => <li key={item}>{item}</li>)}{state.phase === 'finished' && <li>{notice.id} · {notice.title} · Finalizado</li>}</ul></details>}
        <OfficeActions key={state.type + state.phase} state={state} workspace={workspace} now={now} />
        <p className="action-feedback" role="status">{state.history.at(-1)?.text}</p><Report state={state} /><details className="secondary-details"><summary>Datos y tiempos del aviso</summary><p className="claim-description">{notice.description}</p><ClaimDetails type={state.type} /><Timings state={state} /></details>
        {state.type === 'guard' && state.report && !state.summarySentAt && <p className="inline-notice">Resumen para dirección programado para {new Date(state.summaryDueAt!).toLocaleString('es-ES')}.</p>}
        {state.type === 'guard' && state.phase === 'finished' && state.messages.some(message => message.from === 'manager') &&
          <section className="notice-history"><h3>Resumen enviado al responsable</h3>
            <p>{state.messages.filter(message => message.from === 'manager').at(-1)?.text}</p>
          </section>}
        <details className="secondary-details"><summary>Seguimiento e historial</summary><Progress state={state} /></details>
        {state.type === 'diy' && <RouteComparison state={state} workspace={workspace} />}
      </section>
        </div>
      </div>
    </div>
    <div className="task-pane" hidden={section !== 'mapa'}><LiveMap /></div>
    <div className="task-pane" hidden={section !== 'flota'}><FleetPanel /></div>
    <section className="task-pane panel side-panel office-agenda" id="office-agenda" hidden={section !== 'agenda'}><h2>Agenda operativa</h2><Agenda workspace={workspace} /></section>
    <section className="task-pane panel side-panel" hidden={section !== 'ajustes'}><h2>Más opciones</h2><details className="secondary-details"><summary>Calendario y configuración de guardias</summary><GuardConfig settings={workspace.guard} state={workspace.cases.guard} /></details><p><a className="text-link" href="/demo/direccion?seccion=historico">Histórico, partes y estadísticas <ArrowRight size={16} /></a></p><button className="btn btn-light" onClick={() => reset.current?.showModal()}><RotateCcw size={17} /> Reiniciar demo</button></section>
  </main>
}

function NoticePicker({ type }: { type: NoticeType }) {
  return <div className="notice-picker"><label htmlFor="notice-picker">Aviso</label><select id="notice-picker" value={type}
    onChange={event => dispatch({ type: 'select', notice: event.target.value as NoticeType })}>
    {Object.entries(noticeTypes).map(([id, name]) => <option key={id} value={id}>{name} · {notices[id as NoticeType].id}</option>)}
  </select></div>
}

function MessageList({ state, recipient }: { state: Demo; recipient: 'client' | 'worker' | 'manager' }) {
  const workspace = useDemo()
  const now = useClock()
  const bottom = useRef<HTMLDivElement>(null)
  const messages = state.messages.filter(message => recipient === 'client'
    ? message.from === 'agent' || message.from === 'client' : message.from === recipient)
  useEffect(() => {
    const pane = bottom.current?.parentElement
    if (pane) pane.scrollTop = pane.scrollHeight
  }, [state.messages, recipient])
  return <div className="chat-log" role="log" aria-label="Mensajes">
    {!messages.length && <div className="chat-empty"><MessageCircle size={28} /><p>{recipient === 'manager' ? 'El responsable recibirá el resumen al finalizar o un aviso si hay una incidencia.'
      : recipient === 'worker' ? 'Los avisos al trabajador aparecerán aquí.' : state.type === 'guard' ? 'La conversación se inicia cuando el trabajador acepta la guardia.'
      : 'La conversación se inicia al aceptar el aviso en oficina.'}</p><a className="btn btn-primary" href={'/demo/oficina?aviso=' + state.type}>Abrir aviso en oficina <ArrowRight size={16} /></a></div>}
    {messages.map((message, i) => <div key={i} className={'bubble ' + (message.from === 'client' ? 'client' : 'agent')}>
      <strong>{message.from === 'client' ? notices[state.type].customer : message.to ? 'Asistente DASEF → ' + workerName(message.to) : message.from === 'manager' ? 'Asistente DASEF → Responsable' : 'Asistente DASEF'}</strong><p>{message.text}</p>
      {message.from === 'worker' && message.to && <div className="whatsapp-location">
        <p><strong>{noticeTypes[state.type]} · {isPriority(state.type) ? 'Prioritaria' : 'Programada'}</strong></p>
        <p>{notices[state.type].id} · {notices[state.type].customer} · {notices[state.type].phone}</p>
        <p>{notices[state.type].description}</p><p>{notices[state.type].address}</p>
        <RoutePreview from={message.card?.from ?? approach(workspace, state, message.to, now).from} to={notices[state.type].location} />
        <p>{message.card?.km ?? approach(workspace, state, message.to, now).km} km · Trayecto estimado {message.card?.eta ?? approach(workspace, state, message.to, now).eta} min · Trabajo previsto {message.card?.duration ?? state.duration} min</p>
        {deadline(state) !== undefined && <p>Plazo restante {remainingText(deadline(state)! - now)}</p>}
        <div className="actions"><a className="btn btn-light" href={'/demo/trabajador?aviso=' + state.type + '&trabajador=' + message.to + '&ubicacion=1'} onClick={() => dispatch({ type: 'select', notice: state.type })}>Consultar ubicación</a>
          <a className="btn btn-primary" href={'/demo/trabajador?aviso=' + state.type + '&trabajador=' + message.to} onClick={() => dispatch({ type: 'select', notice: state.type })}>Abrir intervención</a></div>
      </div>}
      <span className="message-receipt"><CheckCheck size={15} aria-hidden="true" /><span className="sr-only">Mensaje simulado</span></span>
    </div>)}
    <div ref={bottom} />
  </div>
}

export function Conversation({ state }: { state: Demo }) {
  const notice = notices[state.type]
  const [recipient, setRecipient] = useState<'client' | 'worker' | 'manager'>('client')
  const [reply, setReply] = useState('')
  const chatOpen = state.phase === 'negotiating' && recipient === 'client'
  function send(text: string) {
    caseAction(state.type, { type: 'reply', text })
    setReply('')
  }
  return <section className="panel chat" aria-label="Simulador de conversación">
    <div className="chat-head"><span className="avatar chat-avatar">{recipient === 'client' ? notice.customer.split(' ').map(word => word[0]).slice(0, 2).join('') : 'DA'}</span><div><h2>{recipient === 'client' ? notice.customer : recipient === 'manager' ? 'Notificaciones al responsable' : 'Notificaciones al trabajador'}</h2><small>{recipient === 'client' ? 'Cliente · ' + notice.phone : 'Avisos de intervención'}</small></div><span className="chat-simulation-label">Simulación</span></div>
    <div className="segmented" aria-label="Conversaciones"><button type="button" aria-pressed={recipient === 'client'} onClick={() => setRecipient('client')}>Cliente</button><button type="button" aria-pressed={recipient === 'worker'} onClick={() => setRecipient('worker')}>Trabajador</button>
      {state.type === 'guard' && <button type="button" aria-pressed={recipient === 'manager'} onClick={() => setRecipient('manager')}>Responsable</button>}
    </div>
    <MessageList state={state} recipient={recipient} />
    {recipient === 'manager' && state.report && <Report state={state} />}
    {chatOpen && <div className="chat-controls">
      <div className="samples">{(state.offer ? ['Sí, me viene bien.', 'Mejor el martes de 12 a 14.'] : ['Puedo el lunes por la tarde.', 'El martes de 10 a 12.']).map(text => <button type="button" key={text} onClick={() => send(text)}>{text}</button>)}</div>
      <form onSubmit={event => { event.preventDefault(); send(reply) }}><label className="sr-only" htmlFor="reply">Mensaje como cliente</label><input id="reply" autoComplete="off" maxLength={240} placeholder="Escribe como cliente…" value={reply} onChange={event => setReply(event.target.value)} />
        <button type="submit" className="icon-btn send-btn" aria-label="Enviar mensaje" disabled={!reply.trim()}><Send size={18} /></button></form>
    </div>}
  </section>
}

export function WhatsApp() {
  const query = new URLSearchParams(location.search).get('aviso')
  useEffect(() => { if (query && query in notices) dispatch({type:'select',notice:query as NoticeType}) }, [query])
  const workspace = useDemo()
  const state = workspace.cases[workspace.active]
  const notice = notices[state.type]
  const slot = state.appointment ?? state.offer
  const priority = isPriority(state.type)
  return <main className="shell workspace whatsapp-workspace">
    <PageTitle title="WhatsApp" detail="Sigue el contacto con el cliente y las notificaciones al trabajador." action={<Status state={state} />} />
    <NoticePicker type={state.type} />
    <div className="office-grid message-grid">
      <Conversation key={state.type} state={state} />
      <section className={'panel side-panel chat-summary notice-panel notice-' + state.type}><div className="panel-heading"><Shield size={22} /><div><h2>Aviso vinculado</h2><p>{notice.id}</p></div></div>
        <TypeTag type={state.type} /><h3>{notice.title}</h3>
        <p>{priority ? 'El asistente informa al cliente según el estado registrado por oficina y el trabajador.'
          : state.phase === 'review' ? 'El cliente ha validado la franja. El responsable puede revisar la propuesta en oficina.'
          : 'La oficina aprueba la cita antes de que el agente envíe las confirmaciones.'}</p>
        {slot && <Appointment slot={slot} arrival={priority} />}
        <a className="btn btn-light" href={'/demo/oficina?aviso=' + state.type}>{state.phase === 'review' ? 'Revisar propuesta en oficina' : 'Abrir aviso en oficina'} <ChevronRight size={17} /></a>
      </section>
    </div>
  </main>
}

export function WorkerJob({ state, worker, workspace, now, compact = false, openWork, openChat }: { state: Demo; worker: WorkerId; workspace: Workspace; now: number; compact?: boolean; openWork?: () => void; openChat?: () => void }) {
  const notice = notices[state.type]
  const slot = state.appointment
  const next = nextStep(state)
  const awaiting = state.phase === 'awaitGuard'
  const closing = state.phase === 'pendingClose'
  return <article className={'field-job worker-job notice-' + state.type + ' worker-job-' + state.phase}>
    <div className="panel-top"><TypeTag type={state.type} /><Status state={state} /></div>
    <div className="claim-heading"><div><h2>{notice.title}</h2><p>{notice.customer} · {notice.id}</p></div></div>
    <p className="worker-address"><MapPin size={19} /> {notice.address} · {notice.area}</p>
    <div className="customer-actions"><a href={'tel:' + notice.phone.replaceAll(' ', '')}><Phone size={17} /> Llamar al cliente</a><a href={'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(notice.address + ', ' + notice.area)} target="_blank" rel="noopener noreferrer"><MapPin size={17} /> Cómo llegar</a></div>
    {!closing && <div className={awaiting ? 'guard-deadlines' : undefined}>
      {awaiting && <p className="guard-response"><span>Plazo de respuesta</span><strong>{remainingText(state.responseBy! - now)}</strong><small>Tu turno autoriza la intervención.</small></p>}
      <Deadline state={state} workspace={workspace} now={now} />
    </div>}
    {awaiting && <div className="actions worker-primary-actions"><button className="btn btn-primary" onClick={() => caseAction(state.type, { type: 'guardReply', actor: worker, accepted: true })}>Aceptar guardia</button><ConfirmReject label="Rechazar guardia" confirm={() => caseAction(state.type, { type: 'guardReply', actor: worker, accepted: false })} /></div>}
    {!slot && state.reservedBy === worker && (openChat ? <button className="btn btn-primary worker-action" onClick={openChat}>Concertar cita por WhatsApp</button> : <a className="btn btn-primary worker-action" href={'/demo/whatsapp?aviso=' + state.type}>Concertar cita por WhatsApp</a>)}
    {slot && next && <button className="btn btn-primary worker-action" onClick={() => caseAction(state.type, { type: 'advance', actor: worker })}>{next.label} <ArrowRight size={18} /></button>}
    {closing && (compact ? <button className="btn btn-primary worker-action" onClick={openWork}>Completar parte <ArrowRight size={18} /></button> : <ReportForm state={state} worker={worker} />)}
    <p className="action-feedback" role="status">{state.history.at(-1)?.text}</p>
    <details className="worker-context"><summary>Ver datos y tiempos</summary>{closing && <Deadline state={state} workspace={workspace} now={now} />}{slot && <Appointment slot={slot} arrival={isPriority(state.type)} />}<p className="claim-description">{notice.description}</p>{slot && <Timings state={state} />}</details>
    <Report state={state} />
    {state.phase === 'finished' && <div className="inline-notice" role="status"><CircleCheck size={20} /> Oficina ya tiene el estado actualizado.</div>}
  </article>
}

export function Worker() {
  const workspace = useDemo(), now = useClock()
  const query = new URLSearchParams(location.search)
  const active = workspace.cases[workspace.active]
  const [selected, setSelected] = useState<WorkerId>(() => workers.find(item => item.id === query.get('trabajador'))?.id ?? active.appointment?.worker ?? active.guardWorker ?? workers[0].id)
  const [section, setSection] = useSection(query.has('aviso') ? 'trabajos' : 'inicio', ['inicio', 'trabajos', 'disponibles', 'vehiculo'])
  const [jobType, setJobType] = useState(query.get('aviso') ?? workspace.active)
  const [availableType, setAvailableType] = useState('urgent')
  const jobs = Object.values(workspace.cases).filter(state => canSeeJob(state, selected)).sort((a, b) => {
    const rank = (state: Demo) => ['travelling', 'arrived', 'working', 'pendingClose'].includes(state.phase) ? 0 : state.phase === 'awaitGuard' ? 1 : state.phase === 'finished' ? 4 : 2
    return rank(a) - rank(b) || (a.appointment?.day ?? 0) - (b.appointment?.day ?? 0) || (a.appointment?.start ?? 0) - (b.appointment?.start ?? 0)
  })
  const nextJob = jobs.find(state => state.phase !== 'finished')
  const job = jobs.find(state => state.type === jobType) ?? nextJob ?? jobs[0]
  const available = Object.values(workspace.cases).filter(state => canClaim(workspace, state, selected, now)).sort((a, b) => Number(isPriority(b.type)) - Number(isPriority(a.type)))
  const chosen = available.find(state => state.type === availableType) ?? available[0]
  function openWork(type: NoticeType) { dispatch({type:'select',notice:type}); setJobType(type); setSection('trabajos') }
  return <main className="shell workspace worker-workspace distilled-worker">
    <PageTitle title={({inicio:'Inicio',trabajos:'Trabajos',disponibles:'Disponibles',vehiculo:'Vehículo'} as Record<string,string>)[section]} detail="Tu jornada, paso a paso." action={<details className="worker-account"><summary>{workerName(selected)} · Cambiar</summary><label className="sr-only" htmlFor="field-worker">Trabajador</label><select id="field-worker" value={selected} onChange={event => { setSelected(event.target.value as WorkerId); const url = new URL(location.href); url.searchParams.set('trabajador', event.target.value); history.replaceState(null, '', url.pathname + url.search) }}>{workers.map(person => <option value={person.id} key={person.id}>{person.name}</option>)}</select></details>} />
    <div className="task-pane" hidden={section !== 'inicio'}>{nextJob ? <section className="panel claim-panel next-job"><h2 className="task-section-label">Siguiente trabajo</h2><WorkerJob state={nextJob} worker={selected} workspace={workspace} now={now} compact openWork={() => openWork(nextJob.type)} /></section> : <section className="worker-empty"><h2>No tienes trabajos pendientes</h2><p>Puedes consultar los avisos disponibles.</p><button className="btn btn-primary" onClick={() => setSection('disponibles')}>Ver disponibles</button></section>}{available.some(state => state.type === 'urgent') && <button className="important-notice" onClick={() => {setAvailableType('urgent');setSection('disponibles')}}><BellRing size={20} /><span><strong>Hay un aviso urgente disponible</strong><small>Ver el aviso y comprobar si puedes atenderlo.</small></span><ArrowRight size={18} /></button>}</div>
    <div className="task-pane" hidden={section !== 'trabajos'}><div className="work-picker" aria-label="Mis trabajos" hidden={jobs.length < 2}>{jobs.map(state => <button key={state.type} aria-pressed={job?.type === state.type} onClick={() => openWork(state.type)}><span>{notices[state.type].customer} · {notices[state.type].id}</span><strong>{notices[state.type].title}</strong><small>{labels[state.phase]}</small></button>)}</div>{job ? <section className="panel claim-panel"><WorkerJob key={job.type} state={job} worker={selected} workspace={workspace} now={now} /></section> : <p className="task-empty">No tienes intervenciones asignadas.</p>}<details className="secondary-details" id="worker-agenda"><summary>Consultar mi agenda</summary><Agenda workspace={workspace} worker={selected} /></details></div>
    <section className="task-pane" hidden={section !== 'disponibles'} aria-label="Siniestros disponibles"><p className="muted">Solo avisos que puedes atender. Los urgentes aparecen primero.</p><div className="work-picker" hidden={available.length < 2}>{available.map(state => <button key={state.type} aria-pressed={chosen?.type === state.type} onClick={() => setAvailableType(state.type)}><span className={'notice-tag notice-' + state.type}>{noticeTypes[state.type]}</span><strong>{notices[state.type].title}</strong><small>{notices[state.type].id}</small></button>)}</div>{chosen ? <article className={'field-job panel side-panel notice-' + chosen.type}><TypeTag type={chosen.type} /><h2>{notices[chosen.type].title}</h2><p>{notices[chosen.type].address} · {chosen.duration} min</p><p className="muted">{approach(workspace, chosen, selected, now).km} km · Trayecto estimado {approach(workspace, chosen, selected, now).eta} min</p><Deadline state={chosen} workspace={workspace} now={now} /><button className="btn btn-primary worker-action" onClick={() => {dispatch({type:'select',notice:chosen.type});caseAction(chosen.type, {type:'claim', actor:selected});setJobType(chosen.type);setSection('trabajos')}}>Coger aviso {notices[chosen.type].id}</button></article> : <p className="task-empty">No hay avisos compatibles disponibles.</p>}</section>
    <div className="task-pane" hidden={section !== 'vehiculo'}><FleetPanel worker={selected} /><details className="worker-vehicle-map"><summary>Ver mi mapa y recorrido</summary><LiveMap worker={selected} /></details></div>
    <nav className="worker-tabs" aria-label="Navegación de la jornada">{[{id:'inicio',label:'Inicio',Icon:Smartphone},{id:'trabajos',label:'Trabajos',Icon:ClipboardList},{id:'disponibles',label:'Disponibles',Icon:BellRing},{id:'vehiculo',label:'Vehículo',Icon:MapPin}].map(({id,label,Icon}) => <button key={id} type="button" aria-pressed={section === id} onClick={() => setSection(id)}><Icon size={20} />{label}</button>)}</nav>
  </main>
}
