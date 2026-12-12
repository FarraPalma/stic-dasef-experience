import { useRef, useState, type FormEvent, type PointerEvent } from 'react'
import { type Demo } from './demo'
import { results, validReport, type Photo, type WorkReport } from './field'
import { notices, workerName, type WorkerId } from './scenarios'
import { caseAction } from './store'
import { dateTime, serviceOutcome, Timings } from './timing'

function Signature({ change }: { change: (data?: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const moved = useRef(false)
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
  return <div><label>Firma del cliente</label>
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
  const [signature, setSignature] = useState<string>()
  const [unsigned, setUnsigned] = useState(false)
  const [photos, setPhotos] = useState<Photo[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const report: WorkReport = {
      notes: String(data.get('notes')), result: String(data.get('result')), materials: String(data.get('materials')),
      observations: String(data.get('observations')), photos,
      signature: unsigned ? undefined : signature, justification: unsigned ? String(data.get('justification')) : undefined,
    }
    if (!validReport(report)) { setError('Completa el informe, resultado, materiales, al menos una foto y la firma o su justificación.'); return }
    caseAction(state.type, { type: 'close', actor: worker, report })
  }
  return <form className="report-form" onSubmit={submit}><h3>Parte de trabajo digital</h3>
    <label>Informe del trabajador<textarea name="notes" maxLength={1600} required /></label>
    <label>Resultado<select name="result" aria-label="Resultado" required><option value="">Selecciona el resultado</option>{results.map(result => <option key={result}>{result}</option>)}</select></label>
    <label>Material utilizado<input name="materials" maxLength={600} required placeholder="Indica el material o «Sin material»" /></label>
    <label>Fotografías del trabajo<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={loading} onChange={async event => {
      const files = Array.from(event.target.files ?? [])
      setLoading(true)
      setError('')
      try {
        if (files.length + photos.length > 3) throw Error('Adjunta un máximo de tres fotografías.')
        const next = await Promise.all(files.map(photoData))
        setPhotos([...photos, ...next])
      } catch (error) { setError(error instanceof Error ? error.message : 'No se pudo leer la imagen.') }
      finally { setLoading(false); event.target.value = '' }
    }} /></label>
    <div className="report-photos">{photos.map((photo, i) => <div key={i}><img src={photo.data} alt={photo.name} /><button type="button" className="btn btn-light" onClick={() => setPhotos(photos.filter((_, n) => n !== i))}>Eliminar foto</button></div>)}</div>
    <label>Observaciones adicionales<textarea name="observations" maxLength={800} /></label>
    <label className="check-label"><input type="checkbox" checked={unsigned} onChange={event => setUnsigned(event.target.checked)} /> No es posible obtener la firma</label>
    {unsigned ? <label>Motivo justificado<textarea name="justification" required maxLength={500} /></label> : <Signature change={setSignature} />}
    {error && <p role="alert" className="error">{error}</p>}
    <button className="btn btn-primary" disabled={loading}>Cerrar parte</button>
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
      <Timings state={state} /><p>{serviceOutcome(state)}</p>
      <h3>Informe</h3><p>{report.notes}</p><h3>Resultado</h3><p>{report.result}</p>
      <h3>Material utilizado</h3><p>{report.materials}</p><h3>Observaciones</h3><p>{report.observations || 'Sin observaciones'}</p>
      <div className="report-photos">{report.photos.map((photo, i) => <img key={i} src={photo.data} alt={'Evidencia ' + (i + 1)} />)}</div>
      <h3>Firma del cliente</h3>{report.signature ? <img className="signature" src={report.signature} alt="Firma manuscrita del cliente" /> : <p>{report.justification}</p>}
    </section>
    <div className="actions"><button className="btn btn-light" onClick={print}>Imprimir / Guardar PDF</button><button className="btn btn-light" onClick={download}>Descargar parte</button></div>
  </details>
}
