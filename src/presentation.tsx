import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, MapPin, Maximize, MessageCircle, Phone } from 'lucide-react'
import { labels, remainingText, deadline } from './demo'
import { OperationsOverview } from './live'
import { FleetPresentation } from './fleet'
import { calendar } from './planning'
import { days, notices, simulatedWeek, time, workerName, workers } from './scenarios'
import { presentationSettings, slides, type SceneKind } from './slides'
import { isExampleWorkspace, useClock, useDemo } from './store'
import { Coordination } from './coordination'
import { activeAssignee } from './field'
import { guidedDemo } from './guided-demo'
import { contextualHref, slideNumber } from './navigation'
import './presentation.css'

function SceneVisual({ kind }: { kind: SceneKind }) {
  const workspace = useDemo()
  const now = useClock()
  const state = workspace.cases.normal
  const notice = notices[state.type]
  if (kind === 'cover' || kind === 'closing' || kind === 'reserved') return null
  const roles = kind === 'process' ? ['Recibir', 'Cuadrar horarios', 'Avisar'] : kind === 'demo' ? ['Entrada', 'Coordinación', 'Parte'] : ['Oficina', 'Trabajador', 'Cliente']
  const captions = kind === 'connected' ? roles.map(() => notice.id) : kind === 'process' ? ['Datos del aviso', 'Disponibilidad de la visita', 'Próximo paso'] : ['Recepción del aviso', 'Agenda y WhatsApp', 'Resultado documentado']
  if (kind === 'process' || kind === 'connected' || kind === 'demo') return <div className="scene-connection">
    {roles.map((role, i) => <div key={role} className="scene-role"><span>{role}</span><p>{captions[i]}</p>{i < 2 && <ArrowRight aria-hidden="true" />}</div>)}
    {kind === 'connected' && <span className="scene-channel"><MessageCircle size={20} /> WhatsApp conecta la operación</span>}
  </div>
  if (kind === 'planning') return <div className="scene-agenda"><div className="scene-agenda-head"><strong>{days[0].label}</strong><span>{simulatedWeek}</span></div>
    {workers.map(worker => <div className="scene-agenda-row" key={worker.id}><strong>{worker.name}</strong><div>{calendar(workspace).filter(stop => stop.day === 0 && stop.worker === worker.id).slice(0, 3).map(stop => <div key={stop.id}><time>{time(stop.start)}–{time(stop.start + stop.duration)}</time><span>{stop.duration} min</span></div>)}</div></div>)}
  </div>
  if (kind === 'priority') return <div className="scene-priorities"><div><strong>4<span> h</span></strong><h2>Urgencia</h2><p>Llegada desde recepción.<br />Criterio provisional.</p></div><div><strong>3<span> h</span></strong><h2>Guardia</h2><p>Llegada desde recepción.<br />Escalado excepcional.</p></div></div>
  if (kind === 'direction') return <OperationsOverview compact />
  if (kind === 'fleet') return <FleetPresentation />
  if (kind === 'call') return <div className="scene-call-art"><Phone size={38} /><strong>{notice.phone}</strong><p>{notice.customer}</p><span>{state.phase === 'incoming' ? 'Llamada simulada desde oficina' : state.calls ? `${state.calls} llamadas registradas` : 'Sin llamadas registradas'}</span></div>
  if (kind === 'conversation') {
    const example = state.messages.length ? undefined : guidedDemo('normal', 'office', now).find(step => step.workspace.cases.normal.phase === 'review')
    return <Coordination state={example?.workspace.cases.normal ?? state} now={example?.now ?? now} example={Boolean(example)} />
  }
  if (kind === 'worker') {
    const job = workspace.cases.guard
    const owner = activeAssignee(job)
    const limit = deadline(job)
    return <div className="scene-phone"><div className="scene-phone-head"><span>DASEF</span><span>{isExampleWorkspace(workspace) ? 'Ejemplo' : 'Equipo de campo'}</span></div>
      <p>{job.report ? 'Última intervención' : owner ? 'Siguiente trabajo' : 'Asignación pendiente'}</p><h2>{notices.guard.title}</h2>
      <span className="scene-phone-status">{labels[job.phase]}</span><div className="scene-phone-time"><span>Llegada desde recepción · 3 h</span>
      <strong>{job.arrivedAt ? 'Llegada registrada' : !owner ? 'Sin titular vigente' : limit === undefined ? '—' : remainingText(limit - now)}</strong></div>
      <p><MapPin size={16} /> {notices.guard.address}</p><div className="scene-phone-foot">{owner ? workerName(owner) : job.report && job.appointment ? workerName(job.appointment.worker) : 'Consultar avisos disponibles'}</div></div>
  }
  return <div className="scene-record-art"><div><span>{notice.id}</span><span>{labels[state.phase]}</span></div><h2>{notice.title}</h2><p>{notice.customer} · {notice.area}</p><dl><div><dt>Procedencia</dt><dd>{notice.origin}</dd></div><div><dt>Trabajador</dt><dd>{state.appointment ? workerName(state.appointment.worker) : 'Asignación pendiente'}</dd></div></dl><span className="scene-record-note">Expediente compartido · Datos de demostración</span></div>
}

export function Presentation() {
  const [index, setIndex] = useState(() => (slideNumber(new URLSearchParams(location.search).get('diapositiva')) ?? 1) - 1)
  const [notesOpen, setNotesOpen] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [fullscreenError, setFullscreenError] = useState(false)
  const workspace = useDemo()
  const slide = slides[index]
  const kind = slide.kind
  const guard = workspace.cases.guard
  const assignment = activeAssignee(guard) ?? (guard.report ? guard.appointment?.worker : undefined)
  const demoPath = kind === 'worker' ? assignment ? '/demo/trabajador?aviso=guard&trabajador=' + assignment : '/demo/trabajador?seccion=disponibles' : slide.path
  function go(next: number) {
    const safe = Math.min(slides.length - 1, Math.max(0, next))
    setIndex(safe)
    history.replaceState(null, '', '/presentacion?diapositiva=' + (safe + 1))
    window.dispatchEvent(new Event('dasef-slide-change'))
    document.title = slides[safe].title + ' · STIC DASEF'
  }
  useEffect(() => {
    function keyboard(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || (event.target instanceof HTMLElement && event.target.closest('select, input, textarea, button, a, summary, [contenteditable=true]'))) return
      if (event.key === ' ' && event.target instanceof HTMLElement && event.target.closest('button, a, summary')) return
      const { next, previous } = presentationSettings.keyboard
      if (next.includes(event.key) || previous.includes(event.key)) { event.preventDefault(); go(index + (next.includes(event.key) ? 1 : -1)) }
      else if (['Home', 'End'].includes(event.key)) { event.preventDefault(); go(event.key === 'Home' ? 0 : slides.length - 1) }
    }
    window.addEventListener('keydown', keyboard)
    return () => window.removeEventListener('keydown', keyboard)
  }, [index])
  useEffect(() => {
    const update = () => { setIsFullscreen(Boolean(document.fullscreenElement)); if (document.fullscreenElement) setNotesOpen(false) }
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.querySelector('.app-stage')?.requestFullscreen()
      setFullscreenError(false)
    } catch { setFullscreenError(true) }
  }
  return <main className="presentation stage-shell">
    <div className="stage-body" data-notes={notesOpen}>
    <section key={index} className={'slide scene scene-' + kind} aria-label={slide.title} aria-live="polite">
      {kind === 'cover' && <img className="scene-photo" src="/tecnico-dasef.webp" alt="" />}
      <div className="slide-content"><h1>{slide.headline}</h1><p>{slide.summary}</p>
        {demoPath && <a className="btn btn-mint" href={contextualHref(demoPath)}>{slide.action} <ArrowRight size={18} /></a>}
        {kind === 'reserved' && <span className="scene-reserved-label">{index === 11 ? 'Espacio reservado' : 'Evolución prevista'}</span>}
      </div>
      <div className="scene-visual"><SceneVisual kind={kind} /></div>
      {kind === 'cover' && <p className="scene-signature">STIC <span>×</span> Grupo DASEF</p>}
      {kind === 'conversation' && <p className="scene-clarification">La salida se comunica al iniciar el desplazamiento.</p>}
    </section>
    {notesOpen && <aside className="stage-notes" id="stage-notes"><h2>Notas del presentador</h2><p>{slide.body}</p>{slide.points && <ul>{slide.points.map(point => <li key={point}>{point}</li>)}</ul>}</aside>}
    </div>
    <div className="stage-navigation">
    <div className="slide-progress" role="progressbar" aria-label="Progreso de la presentación" aria-valuemin={1} aria-valuenow={index + 1} aria-valuemax={slides.length}><span style={{ transform: `scaleX(${(index + 1) / slides.length})` }} /></div>
    <div className="presentation-controls"><a className="icon-btn" href={contextualHref('/')} title="Volver al inicio" aria-label="Volver al inicio"><ArrowLeft size={17} /></a><button className="icon-btn" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Diapositiva anterior"><ArrowLeft /></button><select aria-label="Ir a diapositiva" value={index} onChange={event => go(Number(event.target.value))}>{slides.map((item, i) => <option key={item.title} value={i}>{i + 1} / {slides.length} · {item.title}</option>)}</select><button className="icon-btn" onClick={() => go(index + 1)} disabled={index === slides.length - 1} aria-label="Diapositiva siguiente"><ArrowRight /></button><button className="btn btn-light" aria-expanded={notesOpen} aria-controls="stage-notes" onClick={() => setNotesOpen(value => !value)}>Notas del presentador</button><button className="icon-btn stage-fullscreen" title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'} aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'} onClick={fullscreen}><Maximize size={17} /></button>{fullscreenError && <span className="stage-fullscreen-error" role="status">Usa la pantalla completa del navegador.</span>}</div>
    </div>
  </main>
}
