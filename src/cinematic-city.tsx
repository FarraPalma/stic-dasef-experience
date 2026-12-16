import { useEffect, useRef, type ReactNode } from 'react'
import * as T from 'three'
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js'
import type { Point } from './scenarios'

export type CityMarker = { id: string; point: Point; color: string; label: string; selected?: boolean }
export type CityLine = { id: string; points: Point[]; color: string; arc?: boolean }
export type CityFrame = {
  markers: CityMarker[]
  lines: CityLine[]
  focus?: Point
  shot: 'wide' | 'alert' | 'assignment' | 'route' | 'site'
  drive?: { id: string; points: Point[] }
  message?: { id: string; from: Point; to: Point; color: string }
}

const world = ([x, y]: Point, height = 0) => new T.Vector3((x - 4.5) * 9, height, (4 - y) * 9)
const office: Point = [3, 5]
const block = new T.BoxGeometry(1, 1, 1)

function city(scene: T.Scene) {
  function box(width: number, height: number, depth: number, at: T.Vector3, color: number) {
    const mesh = new T.Mesh(block, new T.MeshStandardMaterial({ color }))
    mesh.scale.set(width, height, depth)
    mesh.position.copy(at)
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
  }
  box(260, 1, 240, new T.Vector3(0, -.55, 0), 0xe4e7de)
  for (let i = -1; i < 10; i++) {
    box(1.7, .07, 89, world([i, 4], .01), 0xf6f7ee)
    box(101, .07, 1.7, world([4, i], .01), 0xf6f7ee)
  }
  const river = new T.CatmullRomCurve3([
    world([-1, 4.8], .10), world([1, 5.2], .10), world([2.6, 6.2], .10),
    world([4.3, 6.0], .10), world([6.3, 6.7], .10), world([9.8, 8.6], .10),
  ])
  const riverPoints = river.getSpacedPoints(72)
  const vertices: number[] = []
  const indices: number[] = []
  riverPoints.forEach((point, index) => {
    const normal = river.getTangentAt(index / (riverPoints.length - 1)).cross(new T.Vector3(0, 1, 0)).multiplyScalar(2.5)
    vertices.push(...point.clone().add(normal).toArray(), ...point.clone().sub(normal).toArray())
    const offset = index * 2
    if (index) indices.push(offset - 2, offset - 1, offset, offset, offset - 1, offset + 1)
  })
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  scene.add(new T.Mesh(geometry, new T.MeshStandardMaterial({ color: 0x9ecbd5, side: T.DoubleSide })))

  const trees = new T.SphereGeometry(1, 8, 6)
  const vegetation = new T.MeshStandardMaterial({ color: 0x83a988 })
  for (let x = -1; x < 9; x++) for (let y = -1; y < 8; y++) {
    for (const [dx, dy] of [[.25, .26], [.72, .68]]) {
      const ground = world([x + dx, y + dy])
      if (riverPoints.some(point => point.distanceTo(ground) < 3.8) || world(office).distanceTo(ground) < 4) continue
      const shade = Math.abs((x * 19 + y * 7 + x * y + dx * 100) % 17)
      if (shade < 5) {
        const tree = new T.Mesh(trees, vegetation)
        tree.position.copy(ground).y = 1.3
        tree.scale.set(.95, 1.4, .95)
        tree.castShadow = true
        scene.add(tree)
      } else {
        const height = 1.6 + shade * .22
        box(2.85, height, 2.85, ground.clone().setY(height / 2), shade < 10 ? 0xd7dfd8 : 0xece9df)
        box(2.95, .19, 2.95, ground.setY(height), 0xf8f8ee)
      }
    }
  }
  box(4.5, 4.7, 4.5, world(office, 2.35), 0x102638)
  box(4.7, .35, 4.7, world(office, 4.75), 0xe7d729)
}

function arc(start: Point, end: Point) {
  const from = world(start, 1)
  const to = world(end, 1)
  return new T.QuadraticBezierCurve3(from, from.clone().lerp(to, .5).setY(5 + from.distanceTo(to) * .32), to)
}

function remove(scene: T.Scene, object: T.Object3D) {
  scene.remove(object)
  object.traverse(child => {
    if (!(child instanceof T.Mesh || child instanceof T.Line)) return
    if (child.geometry !== block) child.geometry.dispose()
    const materials = Array.isArray(child.material) ? child.material : [child.material]
    materials.forEach(material => material.dispose())
  })
}

function marker(data: CityMarker) {
  const group = new T.Group()
  const color = new T.MeshStandardMaterial({ color: data.color, roughness: .5 })
  const foot = new T.Mesh(new T.CylinderGeometry(1.12, 1.35, .13, 24), color)
  const tip = new T.Mesh(new T.ConeGeometry(.68, 1.7, 16), color)
  const head = new T.Mesh(new T.SphereGeometry(.92, 16, 12), color)
  tip.rotation.x = Math.PI
  tip.position.y = .96
  head.position.y = 2.03
  const tag = document.createElement('span')
  tag.className = 'cinematic-label'
  tag.dataset.selected = String(Boolean(data.selected))
  const label = new CSS2DObject(tag)
  label.position.y = data.id === 'office' ? 5.4 : 3.7
  group.add(label)
  if (data.id !== 'office') group.add(foot, tip, head)
  return { group, tag, color }
}

export function CinematicCity({ frame, fallback }: { frame: CityFrame; fallback: ReactNode }) {
  const mount = useRef<HTMLDivElement>(null)
  const latest = useRef(frame)
  latest.current = frame

  useEffect(() => {
    const host = mount.current!
    let renderer: T.WebGLRenderer
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: false })
    } catch {
      return
    }
    const scene = new T.Scene()
    scene.background = new T.Color(0xe4e7de)
    scene.fog = new T.Fog(0xe4e7de, 105, 235)
    const camera = new T.PerspectiveCamera(36, 1, .2, 300)
    camera.position.set(45, 80, 110)
    const look = new T.Vector3()
    const sun = new T.DirectionalLight(0xfff5e1, 2.5)
    sun.position.set(-35, 62, 24)
    sun.castShadow = true
    Object.assign(sun.shadow.camera, { left: -52, right: 52, top: 52, bottom: -52, far: 145 })
    sun.shadow.mapSize.set(1024, 1024)
    sun.shadow.normalBias = .12
    scene.add(sun, new T.HemisphereLight(0xffffff, 0xacb9af, 2))
    city(scene)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.needsUpdate = true
    const labels = new CSS2DRenderer()
    labels.domElement.className = 'cinematic-labels'
    host.append(renderer.domElement, labels.domElement)
    const lostContext = () => { delete host.dataset.ready }
    renderer.domElement.addEventListener('webglcontextlost', lostContext)
    const resize = new ResizeObserver(() => {
      const width = host.clientWidth
      const height = host.clientHeight
      camera.aspect = width / Math.max(height, 1)
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
      labels.setSize(width, height)
    })
    resize.observe(host)

    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const markers = new Map<string, ReturnType<typeof marker>>()
    const lines = new Map<string, { key: string; object: T.Mesh }>()
    const pulse = new T.Mesh(new T.RingGeometry(1.15, 1.48, 36), new T.MeshBasicMaterial({ color: 0xd33449, transparent: true, side: T.DoubleSide, depthWrite: false }))
    pulse.rotation.x = -Math.PI / 2
    scene.add(pulse)
    const letter = new T.Mesh(new T.BoxGeometry(1.45, .92, .16), new T.MeshBasicMaterial())
    const fold = new T.Line(new T.BufferGeometry().setFromPoints([
      new T.Vector3(-.60, .30, .09), new T.Vector3(0, -.09, .09), new T.Vector3(.60, .30, .09),
    ]), new T.LineBasicMaterial({ color: 0xffffff }))
    letter.add(fold)
    scene.add(letter)
    let packet: ReturnType<typeof arc> | undefined
    let messageId = latest.current.message?.id
    let sent = 0
    let previous: CityFrame | undefined
    let driveAt = 0
    const sync = (data: CityFrame, now: number) => {
      for (const [id, entry] of markers) if (!data.markers.some(item => item.id === id)) {
        remove(scene, entry.group)
        markers.delete(id)
      }
      for (const item of data.markers) {
        let entry = markers.get(item.id)
        if (!entry) {
          entry = marker(item)
          entry.group.position.copy(world(item.point))
          markers.set(item.id, entry)
          scene.add(entry.group)
        }
        entry.tag.textContent = item.label
        entry.tag.dataset.selected = String(Boolean(item.selected))
        entry.color.color.set(item.color)
      }
      for (const [id, entry] of lines) if (!data.lines.some(item => item.id === id)) {
        remove(scene, entry.object)
        lines.delete(id)
      }
      for (const line of data.lines) {
        const key = JSON.stringify(line)
        const entry = lines.get(line.id)
        if (entry?.key === key) continue
        if (entry) remove(scene, entry.object)
        const segments = line.arc ? arc(line.points[0], line.points[1]).getPoints(28) : line.points.map(point => world(point, .18))
        const paths = new T.CurvePath<T.Vector3>()
        segments.slice(1).forEach((end, index) => {
          if (!end.equals(segments[index])) paths.add(new T.LineCurve3(segments[index], end))
        })
        if (!paths.curves.length) {
          lines.delete(line.id)
          continue
        }
        const object = new T.Mesh(new T.TubeGeometry(paths, 40, line.arc ? .14 : .22, 6, false),
          new T.MeshBasicMaterial({ color: line.color, transparent: true, opacity: line.arc ? .73 : .94 }))
        scene.add(object)
        lines.set(line.id, { key, object })
      }
      if (data.message && data.message.id !== messageId) {
        messageId = data.message.id
        packet = arc(data.message.from, data.message.to)
        letter.material.color.set(data.message.color)
        sent = now
      }
      if (!data.message) messageId = undefined
    }

    let last = 0
    renderer.setAnimationLoop(now => {
      if (document.hidden || !host.clientWidth || now - last < 30) return
      const data = latest.current
      if (previous !== data) {
        if (data.drive && (!previous?.drive || previous.drive.id !== data.drive.id)) driveAt = now
        sync(data, now)
        previous = data
      }
      const ease = motion.matches ? 1 : 1 - Math.exp(-Math.min(now - last, 50) / 260)
      last = now
      for (const item of data.markers) markers.get(item.id)?.group.position.lerp(world(item.point), ease)
      if (data.drive) {
        const [from, corner, to] = data.drive.points.map(point => world(point))
        const first = from.distanceTo(corner)
        const length = first + corner.distanceTo(to)
        const distance = Math.min(1, motion.matches ? 1 : (now - driveAt) / 3200) * length
        const point = distance < first ? from.lerp(corner, distance / first) :
          corner.lerp(to, length === first ? 1 : (distance - first) / (length - first))
        markers.get(data.drive.id)?.group.position.copy(point)
      }
      const focus = data.focus ? world(data.focus) : new T.Vector3()
      const wide = data.shot === 'wide'
      if (wide) focus.set(0, 0, 0)
      const distance = { wide: 1, alert: .53, assignment: .76, route: .66, site: .4 }[data.shot] * Math.max(1, .97 / camera.aspect)
      const offset = new T.Vector3(wide ? 26 : 20, 72, 94).multiplyScalar(distance)
      look.lerp(focus, ease)
      camera.position.lerp(focus.clone().add(offset), ease)
      camera.lookAt(look)
      const active = data.markers.find(item => item.selected)
      pulse.visible = Boolean(active)
      if (active) {
        pulse.position.copy(world(active.point, .2))
        pulse.material.color.set(active.color)
        const phase = motion.matches ? .28 : now % 1700 / 1700
        pulse.scale.setScalar(1 + phase * 2.7)
        pulse.material.opacity = .8 * (1 - phase)
      }
      const progress = (now - sent) / 1550
      letter.visible = Boolean(packet && progress < 1 && !motion.matches)
      if (letter.visible && packet) {
        letter.position.copy(packet.getPointAt(progress))
        letter.quaternion.copy(camera.quaternion)
      }
      renderer.render(scene, camera)
      labels.render(scene, camera)
      if (!renderer.getContext().isContextLost() && renderer.domElement.width > 0) host.dataset.ready = 'true'
    })
    return () => {
      resize.disconnect()
      renderer.setAnimationLoop(null)
      for (const object of [...scene.children]) remove(scene, object)
      renderer.domElement.removeEventListener('webglcontextlost', lostContext)
      renderer.dispose()
      renderer.forceContextLoss()
      host.replaceChildren()
      delete host.dataset.ready
    }
  }, [])

  return <div className="cinematic-city">
    <div className="cinematic-fallback">{fallback}</div>
    <div className="cinematic-renderer" aria-hidden="true" ref={mount} />
  </div>
}
