import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from 'react'
import { type Demo } from './demo'
import { results, validReport, type Photo, type WorkReport } from './field'
import { notices, workerName, type WorkerId } from './scenarios'
import { caseAction } from './store'
import { dateTime, serviceOutcome, Timings } from './timing'

function Signature({ change, initial }: { change: (data?: string) => void; initial?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const moved = useRef(false)
  useEffect(() => {
    if (!initial) return
    const img = new Image()
    let active = true
    img.onload = () => { if (active) ref.current?.getContext('2d')?.drawImage(img, 0, 0, 600, 180) }
    img.src = initial
    return () => { active = false }
  }, [])
  function point(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    return [(event.clientX - rect.left) * 600 / rect.width, (event.clientY - rect.top) * 180 / rect.height]
  }
  function start(event: PointerEvent<HTMLCanvasElement>) {
    event.preventDefault()
    const ctx = event.currentTarget.getContext('2d')!
    event.currentTarget.setPointerCapture(event.pointerId)
    ctx.beginPath()
    ctx.moveTo(...point(event) as [number, number])
    drawing.current = true
    moved.current = false
  }
  function move(event: PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return
    const ctx = event.currentTarget.getContext('2d')!
    ctx.strokeStyle = '#102638'
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    ctx.lineTo(...point(event) as [number, number])
    ctx.stroke()
    moved.current = true
  }
  function finish() {
    if (drawing.current && moved.current) change(ref.current!.toDataURL('image/png'))
    drawing.current = false
  }
  return <div className="signature-field"><label>Firma del cliente</label><p className="muted">Firma dentro del recuadro. Si no es posible, indica el motivo.</p>
    <canvas ref={ref} width={600} height={180} className="signature" aria-label="Firma manuscrita del cliente" onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} />
    <button className="btn btn-light" type="button" onClick={() => { ref.current!.getContext('2d')!.clearRect(0, 0, 600, 180); change() }}>Borrar firma</button>
  </div>
}

async function photoData(file: File): Promise<Photo> {
  const bitmap = await createImageBitmap(file)
  const ratio = Math.min(1, 960 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * ratio)
  canvas.height = Math.round(bitmap.height * ratio)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  let data = canvas.toDataURL('image/jpeg', .65)
  if (data.length > 80_000) data = canvas.toDataURL('image/jpeg', .3)
  if (data.length > 80_000) throw Error('La fotografía es demasiado grande. Adjunta una imagen de menor tamaño.')
  return { name: file.name.slice(0, 120), data }
}

export function ReportForm({ state, worker }: { state: Demo; worker: WorkerId }) {
  const draftKey = `stic-dasef-report-draft:${state.type}:${state.receivedAt}:${worker}`
  const [draft] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(draftKey) ?? '{}') as Partial<WorkReport & { unsigned: boolean; step: number }> }
    catch { return {} as Partial<WorkReport & { unsigned: boolean; step: number }> }
  })
  const form = useRef<HTMLFormElement>(null)
  const [step, setStep] = useState(Math.min(2, Math.max(0, draft.step ?? 0)))
  const [closeAsked, setCloseAsked] = useState(false)
  const [signature, setSignature] = useState<string | undefined>(draft.signature)
  const [unsigned, setUnsigned] = useState(draft.unsigned ?? false)
  const [photos, setPhotos] = useState<Photo[]>(draft.photos ?? [])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [draftStatus, setDraftStatus] = useState('')
  function saveDraft() {
    if (!form.current) return
    const data = Object.fromEntries(new FormData(form.current))
    try {
      const cached = JSON.parse(sessionStorage.getItem(draftKey) ?? '{}') as Partial<WorkReport>
      sessionStorage.setItem(draftKey, JSON.stringify({ notes: data.notes ?? '', result: data.result ?? '', materials: data.materials ?? '', observations: data.observations ?? '', justification: data.justification ?? cached.justification ?? '', photos, signature, unsigned, step }))
      setDraftStatus('Borrador guardado en esta pestaña.')
    } catch { setDraftStatus('No se pudo guardar el borrador. Mantén esta pestaña abierta hasta cerrar el parte.') }
  }
  useEffect(() => { saveDraft(); setCloseAsked(false) }, [photos, signature, unsigned, step])
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (step < 2) { next(); return }
    const data = new FormData(event.currentTarget)
    const report: WorkReport = {
      notes: String(data.get('notes')), result: String(data.get('result')), materials: String(data.get('materials')),
      observations: String(data.get('observations')), photos,
      signature: unsigned ? undefined : signature, justification: unsigned ? String(data.get('justification')) : undefined,
    }
    if (!validReport(report)) { setError('Completa el informe, resultado, materiales, al menos una foto y la firma o su justificación.'); setStep(!report.notes.trim() || !report.result || !report.materials.trim() ? 0 : !photos.length ? 1 : 2); return }
    if (!closeAsked) { setCloseAsked(true); return }
    caseAction(state.type, { type: 'close', actor: worker, report })
  }
  function next() {
    const data = new FormData(form.current!)
    if (step === 0 && (!String(data.get('notes')).trim() || !String(data.get('result')) || !String(data.get('materials')).trim())) { setError('Escribe qué has hecho, el resultado y el material utilizado.'); return }
    if (step === 1 && !photos.length) { setError('Añade al menos una fotografía del trabajo.'); return }
    setError(''); setStep(step + 1)
  }
  return <form ref={form} className="report-form" noValidate onSubmit={submit} onChange={() => {setCloseAsked(false);saveDraft()}}><h3>Completar parte</h3><p className="report-step" role="status">Paso {step + 1} de 3 · {['Trabajo realizado', 'Fotografías', 'Firma del cliente'][step]}</p><p className="muted">El aviso, cliente, trabajador y tiempos se incorporan automáticamente.</p>
    <fieldset hidden={step !== 0}><legend>Trabajo realizado</legend>
    <label>Informe del trabajador<textarea name="notes" aria-label="Informe del trabajador" maxLength={1600} required defaultValue={draft.notes} /></label>
    <label>Resultado<select name="result" aria-label="Resultado" required defaultValue={draft.result ?? ''}><option value="">Selecciona el resultado</option>{results.map(result => <option key={result}>{result}</option>)}</select></label>
    <label>Material utilizado<input name="materials" maxLength={600} required placeholder="Indica el material o «Sin material»" defaultValue={draft.materials} /></label><button type="button" className="text-link" onClick={() => { (form.current!.elements.namedItem('materials') as HTMLInputElement).value = 'Sin material'; setCloseAsked(false); saveDraft() }}>No he utilizado material</button>
    <details className="secondary-details"><summary>Añadir observaciones (opcional)</summary><label>Observaciones adicionales<textarea name="observations" aria-label="Observaciones adicionales" maxLength={800} defaultValue={draft.observations} /><span className="muted">Opcional.</span></label></details>
    </fieldset><fieldset hidden={step !== 1}><legend>Fotografías del trabajo</legend>
    <label className="photo-upload">Fotografías del trabajo<span className="upload-action">{loading ? 'Preparando fotografías…' : 'Añadir fotografías'}</span><input type="file" aria-label="Fotografías del trabajo" aria-describedby={'photo-guide-' + state.type} accept="image/jpeg,image/png,image/webp" multiple disabled={loading} onChange={async event => {
      const files = Array.from(event.target.files ?? [])
      setLoading(true)
      setError('')
      try {
        if (files.length + photos.length > 3) throw Error('Adjunta un máximo de tres fotografías.')
        const next = await Promise.all(files.map(photoData))
        setPhotos([...photos, ...next])
      } catch (error) { setError(error instanceof Error ? error.message : 'No se pudo leer la imagen.') }
      finally { setLoading(false); event.target.value = '' }
    }} /><span className="muted" id={'photo-guide-' + state.type}>Al menos una foto. Máximo 3 · JPG, PNG o WebP.</span></label>
    <div className="report-photos">{photos.map((photo, i) => <div key={i}><img src={photo.data} alt={photo.name} /><button type="button" className="btn btn-light" onClick={() => setPhotos(photos.filter((_, n) => n !== i))}>Eliminar foto</button></div>)}</div>
    </fieldset><fieldset hidden={step !== 2}><legend>Firma del cliente</legend>
    <label className="check-label"><input type="checkbox" checked={unsigned} onChange={event => setUnsigned(event.target.checked)} /> No es posible obtener la firma</label>
    {unsigned ? <label>Motivo justificado<textarea name="justification" aria-label="Motivo justificado" required maxLength={500} defaultValue={draft.justification} /></label> : <Signature change={setSignature} initial={signature} />}
    </fieldset><p className="draft-status" role="status">{draftStatus}</p>
    {error && <p role="alert" className="error">{error}</p>}
    <div className="report-navigation">{closeAsked ? <div className="inline-confirm" role="alert"><p>¿Cerrar el parte? Quedará disponible para oficina con las fotos y la firma.</p><button className="btn btn-primary" type="submit" disabled={loading}>Confirmar cierre</button><button className="btn btn-light" type="button" onClick={() => setCloseAsked(false)}>Volver al parte</button></div> : <>{step > 0 && <button className="btn btn-light" type="button" onClick={() => {setError('');setStep(step - 1)}}>Atrás</button>}{step < 2 ? <button className="btn btn-primary" type="button" onClick={next} disabled={loading}>Continuar</button> : <button className="btn btn-primary" type="submit" disabled={loading}>Cerrar parte</button>}</>}</div>
  </form>
}

export function Report({ state }: { state: Demo }) {
  const section = useRef<HTMLElement>(null)
  const report = state.report
  if (!report || !state.appointment) return null
  const notice = notices[state.type]
  function print() {
    const popup = window.open('', '_blank')
    if (!popup) return
    popup.addEventListener('load', () => popup.print(), { once: true })
    popup.document.write('<!doctype html><html lang="es"><title>Parte DASEF</title><style>body{font:15px system-ui;padding:30px;color:#102638}img{max-width:250px;max-height:180px}button{display:none}dt{font-weight:bold}dd{margin:0 0 12px}h3{margin-top:24px}</style><body>' + section.current!.innerHTML + '</body></html>')
    popup.document.close()
  }
  function download() {
    const url = URL.createObjectURL(new Blob(['<!doctype html><html lang="es"><meta charset="UTF-8"><title>Parte DASEF</title><body>' + section.current!.innerHTML + '</body></html>'], { type: 'text/html;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = notice.id + '-parte.html'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <details className="report-view"><summary>Consultar parte · {notice.id}</summary>
    <section ref={section}><h2>Parte DASEF · {notice.id}</h2><p>{notice.customer} · {notice.phone}</p><p>{notice.address} · {notice.area}</p>
      <p>{notice.title} · {workerName(state.appointment.worker)} · Cerrado {dateTime(state.closedAt)}</p>
      <Timings state={state} expanded /><p>{serviceOutcome(state)}</p>
      <h3>Informe</h3><p>{report.notes}</p><h3>Resultado</h3><p>{report.result}</p>
      <h3>Material utilizado</h3><p>{report.materials}</p><h3>Observaciones</h3><p>{report.observations || 'Sin observaciones'}</p>
      <div className="report-photos">{report.photos.map((photo, i) => <img key={i} src={photo.data} alt={'Evidencia ' + (i + 1)} />)}</div>
      <h3>Firma del cliente</h3>{report.signature ? <img className="signature" src={report.signature} alt="Firma manuscrita del cliente" /> : <p>{report.justification}</p>}
    </section>
    <div className="actions"><button className="btn btn-light" onClick={print}>Imprimir / Guardar PDF</button><button className="btn btn-light" onClick={download}>Descargar parte</button></div>
  </details>
}
