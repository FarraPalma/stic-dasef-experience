import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowDownRight, ArrowLeft, ArrowRight, Clapperboard, LayoutDashboard, Maximize, Menu,
  MessageCircle, Smartphone, X,
} from 'lucide-react'
import { Direction, LivePage } from './live'
import { Office, WhatsApp, Worker } from './views'
import { pendingViews, presentationSettings, slides } from './slides'
import './styles.css'

const demoLinks = [
  { href: '/demo/oficina', name: 'Oficina', title: 'Centro de operaciones', description: 'Gestiona avisos, citas y asignaciones.', icon: LayoutDashboard },
  { href: '/demo/trabajador', name: 'Trabajador', title: 'App del trabajador', description: 'Consulta la agenda y actualiza la intervención.', icon: Smartphone },
  { href: '/demo/whatsapp', name: 'WhatsApp', title: 'Simulador WhatsApp', description: 'Coordina la visita con el cliente.', icon: MessageCircle },
]

function Brand() {
  return <a className="brand" href="/" aria-label="STIC DASEF Experience, inicio">
    <span className="brand-mark"><span /></span>
    <strong>STIC<span> / </span>DASEF</strong>
  </a>
}

function Header({ path }: { path: string }) {
  const [open, setOpen] = useState(false)
  const links = [{ href: '/', name: 'Inicio' }, { href: '/presentacion', name: 'Presentación' }, ...demoLinks, { href: '/demo/direccion', name: 'Dirección' }]
  return <header className="topbar"><div className="shell header-layout">
    <Brand />
    <button className="icon-btn menu-toggle" type="button" aria-expanded={open} aria-label={open ? 'Cerrar navegación' : 'Abrir navegación'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    <nav className={open ? 'topnav open' : 'topnav'} aria-label="Navegación principal">
      {links.map(({ href, name }) => <a key={href} href={href} aria-current={path === href ? 'page' : undefined} onClick={() => setOpen(false)}>{name}</a>)}
    </nav>
    <span className="header-demo"><i /> Demostración</span>
  </div></header>
}

function Home() {
  return <main className="shell home">
    <section className="hero">
      <div className="hero-content">
        <p className="eyebrow"><span /> Experiencia comercial · Grupo DASEF</p>
        <h1>Del aviso a la<br className="wide-break" /> intervención.</h1>
        <p className="hero-copy">Una plataforma para coordinar a oficina, trabajadores y clientes, con WhatsApp como canal de comunicación.</p>
        <div className="flex flex-wrap gap-3">
          <a className="btn btn-mint" href="/presentacion"><Clapperboard size={18} /> Iniciar presentación <ArrowRight size={17} /></a>
          <a className="btn btn-ghost" href="/demo/oficina">Ir a la demo <ArrowDownRight size={17} /></a>
        </div>
      </div>
      <div className="hero-image" aria-hidden="true"><div className="image-corner" /></div>
    </section>
    <section className="home-demo" aria-labelledby="demo-heading">
      <div className="section-lead"><div><p className="eyebrow">Demostración interactiva</p><h2 id="demo-heading">Cinco avisos, tres vistas</h2></div><p>El estado de cada aviso se comparte entre las tres vistas.</p></div>
      <div className="home-grid">{demoLinks.map(({ href, title, description, icon: Icon }) =>
        <a className="home-card" key={href} href={href}><span className="tile-icon"><Icon size={22} /></span><span><strong>{title}</strong><small>{description}</small></span><ArrowRight className="card-arrow" size={18} /></a>
      )}</div>
    </section>
  </main>
}

function Presentation() {
  const getSlide = () => Math.min(slides.length - 1, Math.max(0, (Number(new URLSearchParams(location.search).get('diapositiva')) || 1) - 1)) | 0
  const [index, setIndex] = useState(getSlide)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [fullscreenError, setFullscreenError] = useState(false)
  const slide = slides[index]
  function go(next: number) {
    const safe = Math.min(slides.length - 1, Math.max(0, next))
    setIndex(safe)
    history.replaceState(null, '', '/presentacion?diapositiva=' + (safe + 1))
  }
  useEffect(() => {
    function keyboard(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      if (event.target instanceof HTMLElement && (event.target.closest('select, input') ||
        (event.key === ' ' && event.target.closest('button, a')))) return
      const { next, previous } = presentationSettings.keyboard
      if (next.includes(event.key) || previous.includes(event.key)) {
        event.preventDefault()
        go(index + (next.includes(event.key) ? 1 : -1))
      } else if (['Home', 'End'].includes(event.key)) {
        event.preventDefault()
        go(event.key === 'Home' ? 0 : slides.length - 1)
      }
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
    } catch {
      setFullscreenError(true)
    }
  }
  return <main className="shell presentation">
    <div className="presentation-head"><span>{presentationSettings.title}</span><button className="btn btn-light" onClick={fullscreen}><Maximize size={17} /> {isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}</button></div>
    {fullscreenError && <p role="status">Usa la opción de pantalla completa de tu navegador.</p>}
    <section className={'slide ' + (index === 0 ? 'slide-cover' : '')} aria-label={slide.title} aria-live="polite">
      <div className="slide-content" key={index}>
        <p className="eyebrow"><span /> {slide.title}</p>
        <h1>{slide.headline}</h1>
        <p>{slide.body}</p>
        {slide.points && <ul>{slide.points.map(point => <li key={point}>{point}</li>)}</ul>}
        {slide.path && <a className="btn btn-mint" href={slide.path} target={isFullscreen ? '_blank' : undefined}>{slide.action} <ArrowRight size={18} /></a>}
      </div>
      <div className="slide-art" aria-hidden="true" key={'art-' + index}><slide.icon strokeWidth={0.75} /></div>
    </section>
    <div className="slide-progress" role="progressbar" aria-label="Progreso de la presentación" aria-valuenow={index + 1} aria-valuemax={slides.length}><span style={{ width: (index + 1) / slides.length * 100 + '%' }} /></div>
    <div className="presentation-controls">
      <button className="icon-btn" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Diapositiva anterior"><ArrowLeft /></button>
      <select aria-label="Ir a diapositiva" value={index} onChange={event => go(Number(event.target.value))}>{slides.map((item, i) => <option key={item.title} value={i}>{i + 1} / {slides.length} · {item.title}</option>)}</select>
      <button className="icon-btn" onClick={() => go(index + 1)} disabled={index === slides.length - 1} aria-label="Diapositiva siguiente"><ArrowRight /></button>
    </div>
  </main>
}

function Placeholder({ path }: { path: keyof typeof pendingViews }) {
  const view = pendingViews[path]
  return <main className="shell"><div className="placeholder panel">
    <span className="tile-icon"><view.icon /></span><p className="eyebrow">Próxima entrega</p>
    <h1>{view.title}</h1><p>{view.description}</p><a className="btn btn-primary" href="/demo/oficina">Ir a la demostración <ArrowRight size={17} /></a>
  </div></main>
}

function viewFor(path: string): ReactNode {
  switch (path) {
    case '/': return <Home />
    case '/presentacion': return <Presentation />
    case '/demo/oficina': return <Office />
    case '/demo/trabajador': return <Worker />
    case '/demo/whatsapp': return <WhatsApp />
    case '/demo/direccion': return <Direction />
    case '/live': return <LivePage />
    case '/stic': return <Placeholder path={path} />
    default: return <main className="shell"><div className="placeholder panel"><h1>Página no encontrada</h1><a className="btn btn-primary" href="/">Volver al inicio</a></div></main>
  }
}

function App() {
  const [storageError, setStorageError] = useState(false)
  const [url, setUrl] = useState(location.pathname + location.search)
  const path = url.split('?')[0].replace(/\/$/, '') || '/'
  useEffect(() => {
    const pop = () => setUrl(location.pathname + location.search)
    const storage = () => setStorageError(true)
    window.addEventListener('dasef-storage-error', storage)
    window.addEventListener('popstate', pop)
    return () => { window.removeEventListener('popstate', pop); window.removeEventListener('dasef-storage-error', storage) }
  }, [])
  function navigate(event: MouseEvent) {
    if (event.defaultPrevented || event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const link = (event.target as Element).closest('a')
    if (!link || link.origin !== location.origin || link.target || link.hash) return
    event.preventDefault()
    if (link.href === location.href) return
    history.pushState(null, '', link.href)
    setUrl(location.pathname + location.search)
    window.scrollTo(0, 0)
  }
  return <div onClick={navigate} className="app">
    <Header path={path} />
    {storageError && <p className="shell error" role="alert">No se pudo guardar el último cambio en este navegador. Descarga el parte antes de recargar la página.</p>}
    <div className="app-main" key={url}>{viewFor(path)}</div>
    <footer className="shell footer"><span>STIC DASEF Experience</span><nav aria-label="Rutas futuras"><a href="/stic">Presentadores</a><a href="/live">DASEF Live</a></nav></footer>
  </div>
}

createRoot(document.getElementById('root')!).render(<App />)
