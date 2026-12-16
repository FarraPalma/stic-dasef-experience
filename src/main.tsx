import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowDownRight, ArrowRight, Clapperboard, LayoutDashboard, Menu,
  CircleCheck, ClipboardList, House, MapPin, MessageCircle, Smartphone, X,
} from 'lucide-react'
import { Direction } from './live'
import { MapExperience } from './map-experience'
import { Office, WhatsApp, Worker } from './views'
import { pendingViews } from './slides'
import { Presentation } from './presentation'
import { labels } from './demo'
import { notices } from './scenarios'
import { dispatch, useDemo } from './store'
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

function Header({ path }: { path: string }) {
  const [open, setOpen] = useState(false)
  const links = [{ href: '/', name: 'Inicio', icon: House }, { href: '/presentacion', name: 'Presentación', icon: Clapperboard }, ...demoLinks, { href: '/demo/direccion', name: 'Dirección', icon: ClipboardList }, { href: '/live', name: 'DASEF Live', icon: MapPin }, { href: '/inicio', name: 'Resumen', icon: House }]
  useEffect(() => {
    function dismiss(event: KeyboardEvent) {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        document.querySelector<HTMLButtonElement>('.menu-toggle')?.focus()
      }
    }
    window.addEventListener('keydown', dismiss)
    return () => window.removeEventListener('keydown', dismiss)
  }, [open])
  const operational = path.startsWith('/demo/') || path === '/live' || path === '/'
  const primary = links.filter(item => !operational || item.href.startsWith('/demo/'))
  const secondary = links.filter(item => !item.href.startsWith('/demo/'))
  return <header className="topbar"><div className="shell header-layout">
    <Brand />
    <button className="icon-btn menu-toggle" type="button" aria-controls="main-navigation" aria-expanded={open} aria-label={open ? 'Cerrar navegación' : 'Abrir navegación'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    <nav id="main-navigation" className={open ? 'topnav open' : 'topnav'} aria-label="Navegación principal">
      {primary.map(({ href, name, icon: Icon }) => <a key={href} href={href} aria-current={path === href ? 'page' : undefined} onClick={() => setOpen(false)}><Icon size={18} aria-hidden="true" /><span>{name}</span>{path === href && <span className="nav-current" aria-hidden="true" />}</a>)}
      {operational && <details className="nav-more"><summary>Más</summary><div>{secondary.map(item => <a key={item.href} href={item.href} onClick={event => {setOpen(false);event.currentTarget.closest('details')?.removeAttribute('open')}}>{item.name}</a>)}<a href="/stic">Presentadores</a></div></details>}
    </nav>
    <span className="header-demo"><i /> Demostración</span>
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
          <a className="btn btn-ghost" href="/live">Ir a la demo <ArrowDownRight size={17} /></a>
        </div>
        <div className="hero-flow" aria-label="Operación conectada"><a href="/demo/oficina"><LayoutDashboard size={17} /> Oficina</a><ArrowRight size={15} /><a href="/demo/whatsapp"><MessageCircle size={17} /> WhatsApp</a><ArrowRight size={15} /><a href="/demo/trabajador"><Smartphone size={17} /> Trabajador</a></div>
      </div>
      <a className="hero-case" href="/live?aviso=normal" onClick={() => dispatch({ type: 'select', notice: 'normal' })} aria-label={'Abrir aviso de demostración ' + notice.id}>
        <div className="hero-case-top"><span><span className="case-dot" /> Aviso de demostración</span><ArrowDownRight size={20} /></div>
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
    <h1>{view.title}</h1><p>Próxima entrega · {view.description}</p><a className="btn btn-primary" href="/live">Ir a la demostración <ArrowRight size={17} /></a>
  </div></main>
}

function viewFor(path: string): ReactNode {
  switch (path) {
    case '/inicio': return <Home />
    case '/': return <MapExperience />
    case '/presentacion': return <Presentation />
    case '/demo/oficina': return <Office />
    case '/demo/trabajador': return <Worker />
    case '/demo/whatsapp': return <WhatsApp />
    case '/demo/direccion': return <Direction />
    case '/live': return <MapExperience />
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
  return <div onClick={navigate} className={'app ' + (path === '/inicio' ? 'app-home' : path === '/demo/trabajador' ? 'app-operations app-worker' : path.startsWith('/demo/') || path === '/live' || path === '/' ? 'app-operations' : path === '/presentacion' ? 'app-stage' : 'app-presentation')}>
    <a className="skip-link" href="#contenido">Saltar al contenido</a>
    <Header path={path} />
    {storageError && <p className="shell error" role="alert">No se pudo guardar el último cambio en este navegador. Descarga el parte antes de recargar la página.</p>}
    <div className="app-main" id="contenido" tabIndex={-1} key={url}>{viewFor(path)}</div>
    <footer className="shell footer"><span>STIC DASEF Experience <span className="footer-note">· Datos ficticios y operativa simulada</span></span><nav aria-label="Más accesos"><a href="/stic">Presentadores</a><a href="/live">DASEF Live</a></nav></footer>
  </div>
}

createRoot(document.getElementById('root')!).render(<App />)
