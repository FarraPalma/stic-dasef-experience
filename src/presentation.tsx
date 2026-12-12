import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, MapPin, Maximize, MessageCircle, Phone } from 'lucide-react'
import { labels, remainingText, deadline } from './demo'
import { workerPosition } from './field'
import { OperationsOverview, RoutePreview } from './live'
import { calendar } from './planning'
import { notices, time, workerName, workers } from './scenarios'
import { presentationSettings, sceneKinds, slides, type SceneKind } from './slides'
import { useClock, useDemo } from './store'
import { useVisualTime } from './useVisualTime'
import './presentation.css'

function SceneVisual({ kind }: { kind: SceneKind }) {
  const workspace = useDemo()
  const now = useClock()
  const visualNow = useVisualTime(workspace, now)
  const state = workspace.cases[workspace.active]
  const notice = notices[state.type]
  if (kind === 'cover' || kind === 'closing' || kind === 'reserved') return null
  if (kind === 'process' || kind === 'connected' || kind === 'demo') return <div className="scene-connection">
    {['Oficina', 'Trabajador', 'Cliente'].map((role, i) => <div key={role} className="scene-role"><span>{role}</span><p>{['Decide y coordina', 'Interviene y registra', 'Concierta su visita'][i]}</p>{i < 2 && <ArrowRight aria-hidden="true" />}</div>)}
    <span className="scene-channel"><MessageCircle size={20} /> WhatsApp conecta la operación</span>
  </div>
  if (kind === 'planning') return <div className="scene-agenda"><div className="scene-agenda-head"><strong>Lunes 14 de diciembre</strong><span>Agenda de demostración</span></div>
    {workers.map(worker => <div className="scene-agenda-row" key={worker.id}><strong>{worker.name}</strong><div>{calendar(workspace).filter(stop => stop.day === 0 && stop.worker === worker.id).slice(0, 3).map(stop => <div key={stop.id}><time>{time(stop.start)}–{time(stop.start + stop.duration)}</time><span>{stop.area}</span></div>)}</div></div>)}
  </div>
  if (kind === 'priority') return <div className="scene-priorities"><div><strong>4<span> h</span></strong><h2>Urgencia</h2><p>Atención desde recepción.<br />Criterio provisional.</p></div><div><strong>3<span> h</span></strong><h2>Guardia</h2><p>Plazo de llegada.<br />Escalado excepcional.</p></div></div>
  if (kind === 'direction') return <OperationsOverview compact />
  if (kind === 'fleet') return <div className="scene-route"><RoutePreview from={workerPosition(workspace, workers[0].id, visualNow)} to={notice.location} /><p><MapPin size={18} /> {notice.address}<span>Recorrido simulado</span></p></div>
  if (kind === 'call') return <div className="scene-call-art"><Phone size={38} /><strong>{notice.phone}</strong><p>{notice.customer}</p><span>Llamada simulada desde oficina</span></div>
  if (kind === 'conversation') return <div className="scene-conversation-art" aria-label="Coordinación de la visita"><div><strong>Cliente</strong><p>Concierta su cita por WhatsApp.</p></div><div><strong>Oficina</strong><p>Revisa y aprueba la propuesta.</p><Check size={20} /></div><div><strong>Trabajador</strong><p>Recibe mapa, dirección y plazos.</p></div><span>La salida se comunica al iniciar el desplazamiento.</span></div>
  if (kind === 'worker') {
    const job = workspace.cases.guard
    return <div className="scene-phone"><div className="scene-phone-head"><span>DASEF</span><span>Equipo de campo</span></div><p>Inicio · Siguiente trabajo</p><h2>{notices.guard.title}</h2><span className="scene-phone-status">{labels[job.phase]}</span><div className="scene-phone-time"><span>Plazo máximo de llegada · 3 h</span><strong>{job.arrivedAt ? 'Llegada registrada' : remainingText(Math.max(0, deadline(job)! - now))}</strong></div><p><MapPin size={16} /> {notices.guard.address}</p><div className="scene-phone-foot">Inicio · Trabajos · Disponibles · Vehículo</div></div>
  }
  return <div className="scene-record-art"><div><span>{notice.id}</span><span>{labels[state.phase]}</span></div><h2>{notice.title}</h2><p>{notice.customer} · {notice.area}</p><dl><div><dt>Procedencia</dt><dd>{notice.origin}</dd></div><div><dt>Trabajador</dt><dd>{state.appointment ? workerName(state.appointment.worker) : 'Asignación pendiente'}</dd></div></dl><span className="scene-record-note">Expediente compartido · Datos de demostración</span></div>
}

export function Presentation() {
  const [index, setIndex] = useState(() => Math.min(slides.length - 1, Math.max(0, (Number(new URLSearchParams(location.search).get('diapositiva')) || 1) - 1)) | 0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [fullscreenError, setFullscreenError] = useState(false)
  const workspace = useDemo()
  const slide = slides[index]
  const kind = sceneKinds[index]
  const demoPath = kind === 'worker' ? '/demo/trabajador?aviso=guard&trabajador=' + (workspace.cases.guard.appointment?.worker ?? workspace.cases.guard.guardWorker ?? 'marcos') : kind === 'planning' ? '/demo/oficina?seccion=agenda' : kind === 'record' ? '/demo/oficina?aviso=' + workspace.active : slide.path
  const firstSentence = slide.body.match(/^.*?[.!?](?:\s|$)/)?.[0].trim() ?? slide.body
  const summary = ['priority', 'conversation', 'direction', 'worker'].includes(kind) ? firstSentence : slide.body
  function go(next: number) {
    const safe = Math.min(slides.length - 1, Math.max(0, next))
    setIndex(safe)
    history.replaceState(null, '', '/presentacion?diapositiva=' + (safe + 1))
  }
  useEffect(() => {
    function keyboard(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || (event.target instanceof HTMLElement && event.target.closest('select, input, textarea, [contenteditable=true]'))) return
      if (event.key === ' ' && event.target instanceof HTMLElement && event.target.closest('button, a, summary')) return
      const { next, previous } = presentationSettings.keyboard
      if (next.includes(event.key) || previous.includes(event.key)) { event.preventDefault(); go(index + (next.includes(event.key) ? 1 : -1)) }
      else if (['Home', 'End'].includes(event.key)) { event.preventDefault(); go(event.key === 'Home' ? 0 : slides.length - 1) }
    }
    window.addEventListener('keydown', keyboard)
    return () => window.removeEventListener('keydown', keyboard)
  }, [index])
  useEffect(() => {
    const update = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.querySelector('.presentation')?.requestFullscreen()
      setFullscreenError(false)
    } catch { setFullscreenError(true) }
  }
  return <main className="presentation stage-shell">
    <div className="presentation-head"><a href="/" className="stage-return" aria-label="Volver al inicio"><ArrowLeft size={17} /> {presentationSettings.title}</a><p className="presentation-topic">{index + 1} / {slides.length} · {slide.title}</p><button className="btn btn-light" onClick={fullscreen}><Maximize size={17} /> {isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}</button></div>
    {fullscreenError && <p role="status">Usa la opción de pantalla completa de tu navegador.</p>}
    <section key={index} className={'slide scene scene-' + kind} aria-label={slide.title} aria-live="polite">
      {kind === 'cover' && <img className="scene-photo" src="/tecnico-dasef.webp" alt="" />}
      <div className="slide-content"><h1>{slide.headline}</h1><p>{summary}</p>
        {slide.path && <a className="btn btn-mint" href={demoPath} target={isFullscreen ? '_blank' : undefined} rel={isFullscreen ? 'noopener' : undefined}>{slide.action} <ArrowRight size={18} /></a>}
      </div>
      <div className="scene-visual"><SceneVisual kind={kind} /></div>
      {kind === 'cover' && <p className="scene-signature">STIC <span>×</span> Grupo DASEF</p>}
      {kind === 'reserved' && <span className="scene-reserved-label">{index === 11 ? 'Espacio reservado' : 'Evolución prevista'}</span>}
    </section>
    <div className="slide-progress" role="progressbar" aria-label="Progreso de la presentación" aria-valuemin={1} aria-valuenow={index + 1} aria-valuemax={slides.length}><span style={{ transform: `scaleX(${(index + 1) / slides.length})` }} /></div>
    <div className="presentation-controls"><button className="icon-btn" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Diapositiva anterior"><ArrowLeft /></button><select aria-label="Ir a diapositiva" value={index} onChange={event => go(Number(event.target.value))}>{slides.map((item, i) => <option key={item.title} value={i}>{i + 1} / {slides.length} · {item.title}</option>)}</select><button className="icon-btn" onClick={() => go(index + 1)} disabled={index === slides.length - 1} aria-label="Diapositiva siguiente"><ArrowRight /></button><span className="stage-keyboard-hint">Avance manual · Flechas para navegar</span></div>
    <details className="stage-notes" key={'notes-' + index}><summary>Notas del presentador</summary><p>{slide.body}</p>{slide.points && <ul>{slide.points.map(point => <li key={point}>{point}</li>)}</ul>}</details>
  </main>
}
