import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { deadline, labels, remainingText, type Demo, type Phase, type Workspace } from './demo'
import { workerStatus } from './field'
import { notices, noticeTypes, workers, type NoticeType } from './scenarios'
import { dispatch, useClock, useDemo } from './store'

export const isActiveWork = (state: Demo) => ['confirmed', 'travelling', 'arrived', 'working', 'pendingClose'].includes(state.phase)
export const needsAttention = (state: Demo) => !['finished', 'rejected'].includes(state.phase)
export const taskOrder = (a: Demo, b: Demo) => {
  const rank = (state: Demo) => ['routing', 'awaitGuard'].includes(state.phase) ? 0 : ['urgent', 'guard'].includes(state.type) && state.arrivedAt === undefined ? 1 : state.phase === 'review' ? 2 : state.phase === 'incoming' ? 3 : 4
  return rank(a) - rank(b) || (deadline(a) ?? Infinity) - (deadline(b) ?? Infinity)
}

export function taskGroups(workspace: Workspace, now: number) {
  const cases = Object.values(workspace.cases)
  const available = workers.filter(person => workerStatus(workspace, person.id, now) === 'available')
  const groups = [
    { id: 'new', label: 'Nuevos', cases: cases.filter(item => item.phase === 'incoming') },
    { id: 'review', label: 'Por aprobar', cases: cases.filter(item => item.phase === 'review') },
    { id: 'active', label: 'En curso', cases: cases.filter(isActiveWork) },
    { id: 'workers', label: 'Técnicos disponibles', cases: [] },
  ].map(item => ({ ...item, count: item.id === 'workers' ? available.length : item.cases.length }))
  return { cases, available, groups, guardWaiting: cases.filter(item => item.phase === 'awaitGuard').length }
}

export function TaskDashboard({ onSelect, compact = false }: { onSelect?: (type: NoticeType) => void; compact?: boolean }) {
  const workspace = useDemo(), now = useClock()
  const [group, setGroup] = useState(() => { const value = new URLSearchParams(location.search).get('lista'); return value && ['attention', 'new', 'review', 'active', 'workers', 'all'].includes(value) ? value : 'attention' })
  const [type, setType] = useState('all')
  const [phase, setPhase] = useState('all')
  const { groups, available, cases, guardWaiting } = taskGroups(workspace, now)
  const base = groups.find(item => item.id === group)?.cases ?? (group === 'all' ? cases : cases.filter(needsAttention))
  const visible = base.filter(item => (type === 'all' || item.type === type) && (phase === 'all' || item.phase === phase)).sort(taskOrder)
  const pending = cases.filter(needsAttention).length
  const filtered = type !== 'all' || phase !== 'all'
  function choose(id: string) { setGroup(id); setType('all'); setPhase('all'); const url = new URL(location.href); url.searchParams.set('lista', id); history.replaceState(null, '', url.pathname + url.search) }
  function select(notice: NoticeType) { dispatch({ type: 'select', notice }); onSelect?.(notice) }
  return <section className={'task-dashboard' + (compact ? ' compact' : '')} aria-label="Bandeja de entrada">
    <div className="task-indicators" aria-label="Acciones pendientes">{groups.map(item => <button key={item.id} type="button" aria-pressed={group === item.id} onClick={() => choose(item.id)}><span>{item.label}</span><strong>{item.count}</strong><ArrowRight size={16} aria-hidden="true" /></button>)}</div>
    <div className="task-list-heading"><h2>{group === 'workers' ? 'Disponibles ahora' : group === 'attention' ? `Pendientes (${pending}) · ${groups[0].count} nuevos y ${guardWaiting} ${guardWaiting === 1 ? 'guardia' : 'guardias'} en espera` : groups.find(item => item.id === group)?.label ?? 'Todos los avisos'}</h2>{group !== 'attention' && <button className="text-link" onClick={() => choose('attention')}>Ver pendientes</button>}</div>
    {group === 'workers' ? <div className="available-people">{available.map(person => <div key={person.id}><strong>{person.name}</strong><span>{person.role} · Disponible</span><a className="text-link" href="/live">Ver en el mapa <ArrowRight size={16} /></a></div>)}{!available.length && <p>No hay trabajadores libres en este momento.</p>}<p className="muted">Disponibilidad de la jornada simulada. La asignación comprueba además la compatibilidad con cada aviso.</p></div> : <>
      <details className="task-filters"><summary>Filtrar avisos</summary><div className="form-grid"><label>Tipo<select aria-label="Tipo de aviso" value={type} onChange={event => setType(event.target.value)}><option value="all">Todos</option>{Object.entries(noticeTypes).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label><label>Estado<select aria-label="Estado del aviso" value={phase} onChange={event => { setPhase(event.target.value) }}><option value="all">Todos</option>{Object.entries(labels).map(([id, name]) => <option key={id} value={id as Phase}>{name}</option>)}</select></label></div></details>
      {filtered && <div className="actions task-filter-status"><p>Mostrando {visible.length} de {base.length}</p>
        {type !== 'all' && <button className="btn btn-light" onClick={() => setType('all')}>{noticeTypes[type as NoticeType]} ×</button>}
        {phase !== 'all' && <button className="btn btn-light" onClick={() => setPhase('all')}>{labels[phase as Phase]} ×</button>}
        <button className="text-link" onClick={() => { setType('all'); setPhase('all') }}>Quitar filtros</button></div>}
      <div className="task-list inbox-list">{visible.map(state => {
        const by = deadline(state)
        const content = <><span className={'notice-tag notice-' + state.type}>{noticeTypes[state.type]}</span><strong>{notices[state.type].title}</strong><span className="task-customer">{notices[state.type].customer} · {notices[state.type].id}</span><span className="task-state">{labels[state.phase]}</span>{by !== undefined && state.arrivedAt === undefined && needsAttention(state) && <time className={'task-deadline notice-' + state.type}>{by <= now ? 'Plazo vencido' : remainingText(by - now)}</time>}<ArrowRight size={17} aria-hidden="true" /></>
        return onSelect ? <button className="task-row" type="button" key={state.type} aria-pressed={compact && state.type === workspace.active} onClick={() => select(state.type)}>{content}</button> : <a className="task-row" key={state.type} href={'/demo/oficina?aviso=' + state.type}>{content}</a>
      })}</div>
      {!visible.length && <p className="task-empty" role="status">No hay avisos en esta lista. <button className="text-link" onClick={() => choose('attention')}>Volver a pendientes</button></p>}
    </>}
  </section>
}

export function SectionNav({ items, value, change, label }: { items: { id: string; label: string }[]; value: string; change: (id: string) => void; label: string }) {
  return <nav className="section-nav" aria-label={label}>{items.map(item => <button key={item.id} type="button" aria-pressed={value === item.id} onClick={() => change(item.id)}>{item.label}</button>)}</nav>
}

export function useSection(fallback: string, allowed: string[]) {
  const [section, setSection] = useState(() => { const value = new URLSearchParams(location.search).get('seccion'); return value && allowed.includes(value) ? value : fallback })
  function change(value: string, replace = false) {
    if (section === value) return
    setSection(value)
    const url = new URL(location.href)
    url.searchParams.set('seccion', value)
    if (replace) history.replaceState(null, '', url)
    else history.pushState(null, '', url)
    window.scrollTo(0, 0)
  }
  return [section, change] as const
}
