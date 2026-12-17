import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowDownRight, ArrowRight, Clapperboard, LayoutDashboard, Menu,
  CircleCheck, ClipboardList, House, MapPin, MessageCircle, Route, Smartphone, X,
} from 'lucide-react'
import { Direction, LivePage } from './live'
import { GuidedJourney } from './map-experience'
import { Office, WhatsApp, Worker } from './views'
import { pendingViews } from './slides'
import { Presentation } from './presentation'
import { labels } from './demo'
import { notices } from './scenarios'
import { startWorkspace, useDemo } from './store'
import { contextualHref, slideOrigin } from './navigation'
import './styles.css'
import './experience.css'
import './distill.css'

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

const links = [
  { href: '/', name: 'Inicio', icon: House },
  { href: '/presentacion', name: 'Presentación', icon: Clapperboard },
  ...demoLinks,
  { href: '/demo/direccion', name: 'Dirección', icon: ClipboardList },
  { href: '/live', name: 'DASEF Live', icon: MapPin },
  { href: '/recorrido', name: 'Recorrido de un aviso', icon: Route },
]

function Header({ path }: { path: string }) {
  const [open, setOpen] = useState(false)
  const [, refreshOrigin] = useState(0)
  useEffect(() => {
    const refresh = () => refreshOrigin(value => value + 1)
    window.addEventListener('dasef-slide-change', refresh)
    return () => window.removeEventListener('dasef-slide-change', refresh)
  }, [])
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    function close() { setOpen(false); toggle.current?.focus() }
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') close() }
    const outside = (event: PointerEvent) => { if (!header.current?.contains(event.target as Node)) close() }
    window.addEventListener('keydown', key)
    window.addEventListener('pointerdown', outside)
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('pointerdown', outside) }
  }, [open])
  return <header className="topbar" ref={header}><div className="shell header-layout">
    <Brand />
    <span className="header-demo"><i /> Demostración</span>
    <button ref={toggle} className="icon-btn menu-toggle" type="button" aria-controls="main-navigation" aria-expanded={open} aria-label={open ? 'Cerrar navegación' : 'Abrir navegación'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    <nav id="main-navigation" className={open ? 'topnav open' : 'topnav'} aria-label="Navegación principal">
      {links.map(({ href, name, icon: Icon }) => <a key={href} href={contextualHref(href)} aria-current={(path === '/inicio' ? '/' : path) === href ? 'page' : undefined} onClick={() => setOpen(false)}><Icon size={17} aria-hidden="true" /><span>{name}</span></a>)}
    </nav>
  </div></header>
}

function Home() {
  const workspace = useDemo()
  const state = workspace.cases.normal
  const notice = notices.normal
  return <main className="home">
    <section className="hero">
      <div className="hero-image" aria-hidden="true"><img src="/tecnico-dasef.webp" alt="" fetchPriority="high" /></div>
      <div className="shell hero-layout"><div className="hero-content">
        <h1>Del aviso<br /> a la <span>intervención.</span></h1>
        <p className="hero-copy">Una plataforma para coordinar a oficina, trabajadores y clientes, con WhatsApp como canal de comunicación.</p>
        <div className="flex flex-wrap gap-3">
          <a className="btn btn-mint" href="/presentacion"><Clapperboard size={18} /> Iniciar presentación <ArrowRight size={17} /></a>
          <a className="btn btn-ghost" href="/recorrido">Recorrido de un aviso <ArrowDownRight size={17} /></a>
        </div>
        <div className="hero-flow" aria-label="Operación conectada"><a href="/demo/oficina"><LayoutDashboard size={17} /> Oficina</a><ArrowRight size={15} /><a href="/demo/whatsapp"><MessageCircle size={17} /> WhatsApp</a><ArrowRight size={15} /><a href="/demo/trabajador"><Smartphone size={17} /> Trabajador</a></div>
      </div>
      <a className="hero-case" href="/demo/oficina?aviso=normal" aria-label={'Abrir aviso de demostración ' + notice.id}>
        <div className="hero-case-top"><span><span className="case-dot" /> Ejemplo · Expediente de oficina</span><ArrowDownRight size={20} /></div>
        <h2>{notice.title}</h2><p>{notice.customer} · {notice.area}</p>
        <div className="hero-case-status"><CircleCheck size={18} /><span>{labels[state.phase]}</span></div>
        <div className="hero-case-bottom"><span>{notice.id}</span><strong>Abrir expediente <ArrowRight size={16} /></strong></div>
      </a></div>
    </section>
    <section className="shell home-demo" aria-labelledby="demo-heading">
      <div className="section-lead"><div><h2 id="demo-heading">Cinco avisos.<br /><span>Una operación conectada.</span></h2><p>Oficina, trabajador y cliente. El estado de cada aviso se comparte entre las tres vistas.</p></div><a className="text-link" href="/live"><MapPin size={17} /> Ver flota y recorridos <ArrowRight size={16} /></a></div>
      <div className="home-grid">{demoLinks.map(({ href, title, description, icon: Icon }) =>
        <a className="home-card" key={href} href={href}><span className="tile-icon"><Icon size={22} /></span><span><strong>{title}</strong><small>{description}</small></span><ArrowRight className="card-arrow" size={18} /></a>
      )}</div>
    </section>
  </main>
}


function Placeholder({ path }: { path: keyof typeof pendingViews }) {
  const view = pendingViews[path]
  return <main className="shell"><div className="placeholder panel">
    <span className="tile-icon"><view.icon /></span>
    <h1>{view.title}</h1><p>{view.description}</p><a className="btn btn-primary" href="/">Volver al inicio <ArrowRight size={17} /></a>
  </div></main>
}

function viewFor(path: string): ReactNode {
  switch (path) {
    case '/':
    case '/inicio': return <Home />
    case '/recorrido': return <GuidedJourney />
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
  const [revision, setRevision] = useState(0)
  const [url, setUrl] = useState(location.pathname + location.search)
  const path = url.split('?')[0].replace(/\/$/, '') || '/'
  useEffect(() => {
    const pop = () => { setUrl(location.pathname + location.search); setRevision(value => value + 1) }
    const storage = () => setStorageError(true)
    window.addEventListener('dasef-storage-error', storage)
    window.addEventListener('popstate', pop)
    return () => { window.removeEventListener('popstate', pop); window.removeEventListener('dasef-storage-error', storage) }
  }, [])
  const firstRender = useRef(true)
  const navigating = useRef(false)
  useEffect(() => {
    if (path.startsWith('/demo/') || path === '/live') void startWorkspace()
    const heading = document.querySelector<HTMLElement>('#contenido h1')
    document.title = (heading?.textContent?.replace(/\s+/g, ' ') ?? 'Demostración') + ' · STIC DASEF'
    if (!firstRender.current) {
      const focus = path === '/presentacion' ? document.querySelector<HTMLElement>('.slide-content a') ?? heading : heading
      focus?.setAttribute('tabindex', focus.tagName === 'A' ? '0' : '-1')
      focus?.focus({ preventScroll: true })
    }
    firstRender.current = false
  }, [path, url, revision])
  async function navigate(event: MouseEvent) {
    if (event.defaultPrevented || event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const link = (event.target as Element).closest('a')
    if (!link || link.origin !== location.origin || link.target || link.hash) return
    event.preventDefault()
    if (navigating.current) return
    const next = new URL(contextualHref(link.pathname + link.search), location.origin)
    if (next.href === location.href) return
    navigating.current = true
    try {
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => undefined)
      if (link.classList.contains('slide-return') || link.classList.contains('journey-return')) history.replaceState(null, '', next)
      else history.pushState(null, '', next)
      setUrl(next.pathname + next.search)
      window.scrollTo(0, 0)
    } finally { navigating.current = false }
  }
  const origin = path === '/presentacion' ? undefined : slideOrigin()
  return <div onClick={navigate} className={'app ' + (path === '/' || path === '/inicio' ? 'app-home' : path === '/demo/trabajador' ? 'app-operations app-worker' : path.startsWith('/demo/') || path === '/live' ? 'app-operations' : path === '/presentacion' ? 'app-stage' : path === '/recorrido' ? 'app-journey' : 'app-presentation')}>
    <a className="skip-link" href="#contenido">Saltar al contenido</a>
    <Header path={path} />
    {storageError && <p className="shell error storage-error" role="alert">No se pudo guardar el último cambio en este navegador. Descarga el parte antes de recargar la página.</p>}
    <div className="app-main" id="contenido" tabIndex={-1} key={url + ':' + revision}>{origin && path !== '/recorrido' && <div className="shell contextual-return"><a className="text-link slide-return" href={'/presentacion?diapositiva=' + origin}><ArrowDownRight size={16} /> Volver a diapositiva {origin}</a></div>}{viewFor(path)}</div>
    <footer className="shell footer"><span>STIC DASEF Experience <span className="footer-note">· Datos ficticios y operativa simulada</span></span></footer>
  </div>
}

createRoot(document.getElementById('root')!).render(<App />)
