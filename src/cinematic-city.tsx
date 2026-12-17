import { useEffect, useRef, type ReactNode } from 'react'
import * as T from 'three'
import { Line2 } from 'three/addons/lines/Line2.js'
import { LineGeometry } from 'three/addons/lines/LineGeometry.js'
import { LineMaterial } from 'three/addons/lines/LineMaterial.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { cityStreets, riverCourse } from './city-map'
import type { Point } from './scenarios'

export type CityMarker = { id: string; point: Point; color: string; label: string; selected?: boolean }
export type CityLine = { id: string; points: Point[]; color: string; arc?: boolean }
export type CityFrame = {
  markers: CityMarker[]
  lines: CityLine[]
  focus?: Point
  night?: boolean
  featured?: string
  snapshot?: boolean
  paused?: boolean
  shot: 'wide' | 'alert' | 'assignment' | 'route' | 'site' | 'close'
  drive?: { id: string; points: Point[]; progress?: number }
  message?: { id: string; from: Point; to: Point; color: string }
}

const world = ([x, y]: Point, height = 0) => new T.Vector3((x - 4.5) * 9, height, (4 - y) * 9)
const office: Point = [3, 5]
const block = new T.BoxGeometry(1, 1, 1)
const gable = new T.CylinderGeometry(.68, .68, 1, 3, 1, false, 0)
gable.rotateX(Math.PI / 2)
const dome = new T.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2)
const canopy = new T.SphereGeometry(1, 8, 6)
const bodywork = new RoundedBoxGeometry(1, 1, 1, 1, .10)
const tyre = new T.CylinderGeometry(.28, .28, .22, 12).rotateZ(Math.PI / 2)
const contact = new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2)
const shared = [block, gable, dome, canopy, bodywork, tyre, contact]

function roadCurve(points: Point[]) {
  const vertices = points.map(point => world(point, .24)).filter((point, index, list) => index === 0 || !point.equals(list[index - 1]))
  const path = new T.CurvePath<T.Vector3>()
  let start = vertices[0]
  for (let i = 1; i < vertices.length - 1; i++) {
    const turn = vertices[i]
    const end = vertices[i + 1]
    const radius = Math.min(.95, vertices[i - 1].distanceTo(turn) * .2, turn.distanceTo(end) * .2)
    const entry = turn.clone().lerp(start, radius / turn.distanceTo(start))
    const exit = turn.clone().lerp(end, radius / turn.distanceTo(end))
    path.add(new T.LineCurve3(start, entry))
    path.add(new T.QuadraticBezierCurve3(entry, turn, exit))
    start = exit
  }
  if (vertices.length > 1) path.add(new T.LineCurve3(start, vertices.at(-1)!))
  return path
}

function driveEase(path: ReturnType<typeof roadCurve>, fraction: number) {
  const t = T.MathUtils.clamp(fraction, 0, 1)
  const ramp = .15
  const eased = t < ramp ? t * t / (2 * ramp) : t > 1 - ramp ? 1 - ramp - (1 - t) ** 2 / (2 * ramp) : t - ramp / 2
  const progress = eased / (1 - ramp)
  const before = path.getTangentAt(Math.max(0, progress - .018))
  const after = path.getTangentAt(Math.min(1, progress + .018))
  const turn = Math.min(1, before.angleTo(after) / (Math.PI / 2))
  return T.MathUtils.clamp(progress - .012 * turn * .3, 0, 1)
}

function city(scene: T.Scene) {
  const surfaces = new Map<string, { geometry: T.BufferGeometry; color: number; glow: boolean; matrices: T.Matrix4[] }>()
  function box(width: number, height: number, depth: number, at: T.Vector3, color: number, geometry: T.BufferGeometry = block, glow = false) {
    const key = geometry.id + ':' + color
    const surface = surfaces.get(key) ?? { geometry, color, glow, matrices: [] }
    surface.matrices.push(new T.Matrix4().makeScale(width, height, depth).setPosition(at))
    surfaces.set(key, surface)
  }
  box(340, 1, 340, new T.Vector3(0, -.68, 0), 0xcbd6c7)
  box(110, .2, 102, new T.Vector3(0, -.12, 0), 0xcbd6c7)
  for (let i = -6; i <= 6; i++) {
    for (const [x, z] of [[i * 8, 49], [i * 8, -49], [49, i * 8], [-54, i * 8]]) {
      const offset = (i * i % 5) * .5
      box(.18, .8, .18, new T.Vector3(x, .35, z + offset), 0x857867)
      box(.85, .85, .85, new T.Vector3(x, 1.05, z + offset), i % 2 ? 0x819879 : 0x53785d, canopy)
    }
  }
  for (const i of cityStreets) {
    box(2.9, .10, 89, world([i, 4], .005), 0xe1e0d6)
    box(101, .10, 2.9, world([4, i], .005), 0xe1e0d6)
    box(2.18, .07, 89, world([i, 4], .04), 0x6f7d80)
    box(101, .07, 2.18, world([4, i], .04), 0x6f7d80)
    for (let j = -1; j < 9; j++) {
      for (const edge of [-1, 1]) {
        box(.08, .11, 6.05, world([i + edge * .126, j + .5], .015), 0xc3c3b9)
        box(6.05, .11, .08, world([j + .5, i + edge * .126], .015), 0xc3c3b9)
      }
      box(.045, .01, 1.9, world([i, j + .5], .081), 0xe1e0d6)
      box(1.9, .01, .045, world([j + .5, i], .081), 0xe1e0d6)
      if ((i + j) % 3 === 0) for (let stripe = -2; stripe <= 2; stripe++) {
        box(.23, .012, .52, world([i + stripe * .043, j + .18], .085), 0xf3f3ec)
      }
    }
  }
  const river = new T.CatmullRomCurve3(riverCourse.map(point => world(point, .10)))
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

  for (const i of cityStreets) {
    const center = world([i, i])
    for (const axis of ['x', 'z'] as const) {
      const other = axis === 'x' ? 'z' : 'x'
      for (let j = 1; j < riverPoints.length; j++) {
        const a = riverPoints[j - 1], b = riverPoints[j]
        if ((a[axis] < center[axis]) === (b[axis] < center[axis])) continue
        const crossing = a.clone().lerp(b, (center[axis] - a[axis]) / (b[axis] - a[axis]))
        const near = riverPoints.filter(point => Math.abs(point[axis] - center[axis]) < 2.7 && Math.abs(point[other] - crossing[other]) < 8)
        const banks = near.map(point => point[other])
        const lo = Math.min(crossing[other], ...banks) - 2.8
        const hi = Math.max(crossing[other], ...banks) + 2.8
        crossing[other] = (lo + hi) / 2
        const length = hi - lo
        const acrossX = axis === 'x'
        box(acrossX ? 2.15 : length, .12, acrossX ? length : 2.15, crossing.clone().setY(.16), 0x6f7d80)
        for (const side of [-1, 1]) {
          const rail = crossing.clone().setY(.22)
          rail[axis] += side * 1.13
          box(acrossX ? .14 : length, .28, acrossX ? length : .14, rail, 0xe1e0d6)
        }
      }
    }
  }
  for (let x = -1; x < 9; x++) for (let y = -1; y < 8; y++) {
    const blockCenter = world([x + .5, y + .5])
    if (riverPoints.some(point => point.distanceTo(blockCenter) < 4.2) || world(office).distanceTo(blockCenter) < 9) continue
    const district = ((x * 19 + y * 7 + x * y) % 17 + 17) % 17
    box(6.1, .10, 6.1, blockCenter, district < 5 ? 0xb9c9ae : 0xcccfbf)
    if (x === 3 && y === 2) {
      // Plaza, nave encalada y torre mirador.
      box(4.5, .15, 5.2, blockCenter.clone().setY(.1), 0xe7ddc9)
      box(2.5, 2.8, 3.2, blockCenter.clone().add(new T.Vector3(0, 1.4, -1.05)), 0xf2eee3)
      box(2.1, 1.05, 3.4, blockCenter.clone().add(new T.Vector3(0, 2.95, -1.05)), 0xa36954, gable)
      box(1.05, 4.6, 1.05, blockCenter.clone().add(new T.Vector3(-1.48, 2.3, .65)), 0xebdfcc)
      box(.62, .83, .62, blockCenter.clone().add(new T.Vector3(-1.48, 4.63, .65)), 0xa36954, dome)
      box(.36, .78, .05, blockCenter.clone().add(new T.Vector3(-1.48, 3.97, 1.19)), 0x4d6269)
      box(.8, .16, .8, blockCenter.clone().add(new T.Vector3(.6, .18, 1.68)), 0x9ecbd5, canopy)
      continue
    }
    for (const [dx, dy] of [[.28, .26], [.72, .70]]) {
      const ground = world([x + dx + (district % 3 - 1) * .03, y + dy + (district % 4 - 1.5) * .025])
      if (riverPoints.some(point => point.distanceTo(ground) < 3.8)) continue
      const shade = Math.abs((district * 19 + Math.floor(dx * 100)) % 17)
      if (shade < 5 || district < 3) {
        const cypress = shade % 2 === 0
        box(.17, .8, .17, ground.clone().setY(.43), 0x857867)
        box(cypress ? .47 : .95, cypress ? 1.42 : .70, cypress ? .47 : 1.01, ground.clone().setY(cypress ? 1.45 : 1.15),
          cypress ? 0x53785d : 0x819879, canopy)
      } else {
        const family = Math.floor(shade) % 3
        const height = family === 2 ? 1.5 + shade * .05 : 1.5 + shade * .20
        const width = [2.4, 2.75, 2.1][family]
        const depth = [2.7, 2.0, 2.55][family]
        box(width, height, depth, ground.clone().setY(height / 2), [0xf1eddf, 0xead6bd, 0xe2e4d8][family])
        box(width + .16, .12, depth + .16, ground.clone().setY(height), 0xf7f2e7)
        if (family !== 0) {
          box(width * .36, .44, depth * .34, ground.clone().setY(height + .24), 0xd8d9cf)
          box(width + .1, .20, .09, ground.clone().add(new T.Vector3(0, height + .09, depth / 2)), 0xf7f2e7)
          box(width + .1, .20, .09, ground.clone().add(new T.Vector3(0, height + .09, -depth / 2)), 0xf7f2e7)
        } else {
          box(width * .83, .75, depth + .10, ground.clone().setY(height + .25), family === 0 ? 0xb4785d : 0x976a58, gable)
          box(.23, .53, .24, ground.clone().add(new T.Vector3(width * .25, height + .52, -.35)), 0xe5d9c8)
        }
        if (family === 1) {
          box(.70, 1.35, depth * .80, ground.clone().add(new T.Vector3(width * .32, .68, depth * .29)), 0xf2eee3)
          box(width * .72, .12, .70, ground.clone().add(new T.Vector3(-.25, 1.46, depth * .60)), 0x819879)
        }
        if (family === 2) {
          box(width * .75, .48, .035, ground.clone().add(new T.Vector3(0, .66, depth / 2 + .03)), 0x647c82)
          box(width + .04, .08, .52, ground.clone().add(new T.Vector3(0, 1.13, depth / 2 + .19)), 0xe7ddc9)
        }
        for (let floor = .75; floor < height - .35; floor += .8) {
          for (const offset of [-.30, 0, .30]) {
            const lit = (district + Math.floor(floor) + offset * 10) % 3 === 0
            box(.29, .33, .045, ground.clone().add(new T.Vector3(width * offset, floor, depth / 2)), lit ? 0xa89068 : 0x5c7278, block, lit)
            box(.045, .33, .29, ground.clone().add(new T.Vector3(width / 2, floor, depth * offset)), 0x647c82)
            if (family === 0) box(.37, .08, .22, ground.clone().add(new T.Vector3(width * offset, floor - .22, depth / 2 + .08)), 0x788681)
          }
        }
        box(.47, .63, .04, ground.clone().add(new T.Vector3(0, .32, depth / 2)), 0x647c82)
      }
    }
  }
  box(3.2, 4.7, 3.2, world(office, 2.35).add(new T.Vector3(2.7, 0, -2.7)), 0x102638)
  box(3.4, .35, 3.4, world(office, 4.75).add(new T.Vector3(2.7, 0, -2.7)), 0xa7ebd8)
  const windows: T.MeshStandardMaterial[] = []
  for (const { geometry, color, glow, matrices } of surfaces.values()) {
    const material = new T.MeshStandardMaterial({ color, roughness: .88, emissive: glow ? 0xf6bc74 : 0x000000, emissiveIntensity: 0 })
    if (glow) windows.push(material)
    const mesh = new T.InstancedMesh(geometry, material, matrices.length)
    matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix))
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
  }
  return windows
}

function arc(start: Point, end: Point) {
  const from = world(start, 1)
  const to = world(end, 1)
  return new T.QuadraticBezierCurve3(from, from.clone().lerp(to, .5).setY(5 + from.distanceTo(to) * .32), to)
}

function remove(scene: T.Scene, object: T.Object3D) {
  scene.remove(object)
  const geometries = new Set<T.BufferGeometry>()
  object.traverse(child => {
    if (!(child instanceof T.Mesh || child instanceof T.Line)) return
    if (child instanceof T.InstancedMesh) child.dispose()
    if (!shared.includes(child.geometry)) geometries.add(child.geometry)
    const materials = Array.isArray(child.material) ? child.material : [child.material]
    materials.forEach(material => material.dispose())
  })
  geometries.forEach(geometry => geometry.dispose())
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
  const labelHeight = data.id === 'office' ? 5.4 : 3.7
  const vehicle = new T.Group()
  if (data.selected) group.add(foot, tip, head)
  else {
    foot.geometry.dispose()
    tip.geometry.dispose()
    head.geometry.dispose()
    if (data.id !== 'office') {
      const parts = new Map<string, { geometry: T.BufferGeometry; tint: number; lamp: boolean; matrices: T.Matrix4[] }>()
      function part(size: [number, number, number], position: [number, number, number], tint: number, geometry: T.BufferGeometry = block, tilt = 0, lamp = false) {
        const key = geometry.id + ':' + tint
        const batch = parts.get(key) ?? { geometry, tint, lamp, matrices: [] }
        const matrix = new T.Matrix4().compose(new T.Vector3(...position),
          new T.Quaternion().setFromEuler(new T.Euler(tilt, 0, 0)), new T.Vector3(...size))
        batch.matrices.push(matrix)
        parts.set(key, batch)
      }
      part([1.45, .95, 1.65], [0, .82, -.43], 0xf7faf8, bodywork)
      part([1.43, .76, .83], [0, .69, .77], 0xf7faf8, bodywork)
      part([1.28, .34, .075], [0, 1.06, .94], 0x294653, bodywork, .48)
      part([1.36, .14, .50], [0, 1.20, .60], 0xf7faf8, bodywork)
      part([1.48, .17, 2.52], [0, .56, -.04], 0x0d8078)
      part([1.42, .18, .16], [0, .4, 1.20], 0x344953)
      part([1.42, .16, .16], [0, .41, -1.28], 0x344953)
      part([.012, .68, .025], [0, .87, -1.261], 0x9ba9a6)
      for (const x of [-.51, .51]) {
        part([.26, .13, .045], [x, .66, 1.20], 0xe9f3e8, block, 0, true)
        part([.16, .20, .045], [x, .69, -1.28], 0xaf474c)
        part([.13, .13, .21], [x * 1.58, .98, .83], 0x294653)
      }
      for (const x of [-.69, .69]) for (const z of [-.79, .75]) {
        part([1, 1, 1], [x, .28, z], 0x26373e, tyre)
      }
      for (const { geometry, tint, lamp, matrices } of parts.values()) {
        const material = new T.MeshStandardMaterial({ color: tint, emissive: lamp ? 0xfaf0c8 : 0, emissiveIntensity: 0 })
        const mesh = new T.InstancedMesh(geometry, material, matrices.length)
        matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix))
        if (lamp) mesh.name = 'headlamp'
        vehicle.add(mesh)
      }
      const shadow = new T.Mesh(contact, new T.MeshBasicMaterial({ color: 0x102638, transparent: true, opacity: .20, depthWrite: false }))
      shadow.position.y = .27
      shadow.scale.set(.95, 1, 1.45)
      vehicle.add(shadow)
      group.add(vehicle)
    }
    group.add(new T.Mesh(new T.BufferGeometry(), color))
  }
  return { group, tag, color, vehicle, labelHeight, appearedAt: 0, size: undefined as { width: number; height: number } | undefined }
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
    const sky = new T.Color(0xe4e7de)
    const fog = new T.Fog(0xe4e7de, 152, 300)
    scene.background = sky
    scene.fog = fog
    const camera = new T.PerspectiveCamera(36, 1, .2, 300)
    camera.position.set(45, 80, 110)
    const look = new T.Vector3()
    const sun = new T.DirectionalLight(0xfff8ef, 1.85)
    sun.position.set(-35, 62, 24)
    sun.castShadow = true
    Object.assign(sun.shadow.camera, { left: -52, right: 52, top: 52, bottom: -52, far: 145 })
    sun.shadow.mapSize.set(1024, 1024)
    sun.shadow.normalBias = .12
    const ambient = new T.HemisphereLight(0xffffff, 0xa5b7ba, 1.1)
    scene.add(sun, ambient)
    const windows = city(scene)
    const daylight = new T.Color(0xe4e7de)
    const darkness = new T.Color(0x1b344a)
    const warm = new T.Color(0xfff4e3)
    const moon = new T.Color(0x9cc8ff)
    let lighting = latest.current.night ? 1 : 0
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.needsUpdate = true
    const labels = document.createElement('div')
    labels.className = 'cinematic-labels'
    host.append(renderer.domElement, labels)
    let lost = false
    const lostContext = () => { lost = true; delete host.dataset.ready; renderer.setAnimationLoop(null) }
    renderer.domElement.addEventListener('webglcontextlost', lostContext)
    let resized = true
    let viewportWidth = 0
    let viewportHeight = 0
    let legend: DOMRect | undefined
    const legendElement = host.closest('.operational-map')?.querySelector('.city-legend')
    const resize = new ResizeObserver(() => {
      resized = true
      viewportWidth = host.clientWidth
      viewportHeight = host.clientHeight
      if (legendElement) {
        const rect = legendElement.getBoundingClientRect()
        const origin = host.getBoundingClientRect()
        legend = new DOMRect(rect.x - origin.x, rect.y - origin.y, rect.width, rect.height)
      }
      camera.aspect = viewportWidth / Math.max(viewportHeight, 1)
      camera.updateProjectionMatrix()
      renderer.setSize(viewportWidth, viewportHeight)
    })
    resize.observe(host)
    if (legendElement) resize.observe(legendElement)

    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const markers = new Map<string, ReturnType<typeof marker>>()
    const lines = new Map<string, { key: string; object: T.Object3D }>()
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
    let messageId: string | undefined
    let sent = 0
    let previous: CityFrame | undefined
    let driveAt = 0
    let driveDuration = 3000
    const sync = (data: CityFrame, now: number) => {
      for (const [id, entry] of markers) if (!data.markers.some(item => item.id === id)) {
        remove(scene, entry.group)
        entry.tag.remove()
        markers.delete(id)
      }
      for (const item of data.markers) {
        let entry = markers.get(item.id)
        if (!entry) {
          entry = marker(item)
          entry.appearedAt = now
          entry.group.position.copy(world(item.point))
          markers.set(item.id, entry)
          scene.add(entry.group)
          labels.append(entry.tag)
        }
        if (entry.tag.textContent !== item.label) {
          entry.tag.textContent = item.label
          entry.size = undefined
        }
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
        const paths = line.arc ? new T.CurvePath<T.Vector3>() : roadCurve(line.points)
        if (line.arc) paths.add(arc(line.points[0], line.points[1]))
        if (!paths.curves.length) {
          lines.delete(line.id)
          continue
        }
        const agenda = line.id.startsWith('agenda-')
        const geometry = new LineGeometry().setPositions(paths.getSpacedPoints(48).flatMap(point => point.toArray()))
        const material = new LineMaterial({ color: new T.Color(line.color).getHex(),
          linewidth: agenda ? 1.5 : line.arc ? 2 : 5, transparent: true, opacity: agenda ? .72 : .96, depthWrite: false,
          dashed: agenda, dashSize: .7, gapSize: .65 })
        const object = new Line2(geometry, material)
        if (agenda) object.computeLineDistances()
        if (!agenda && !line.arc) {
          const border = new Line2(geometry, new LineMaterial({ color: 0x102638, linewidth: 9, depthWrite: false,
            transparent: true }))
          const occluded = new Line2(geometry, new LineMaterial({ color: material.color.getHex(),
            linewidth: 3, transparent: true, opacity: .48, depthWrite: false, depthFunc: T.GreaterDepth }))
          border.renderOrder = 2
          object.renderOrder = 3
          occluded.renderOrder = 4
          object.add(border, occluded)
        }
        scene.add(object)
        lines.set(line.id, { key, object })
      }
      if (data.message && data.message.id !== messageId) {
        messageId = data.message.id
        packet = arc(data.message.from, data.message.to)
        letter.material.color.set(data.message.color)
        sent = now
      }
      if (!data.message) {
        messageId = undefined
        packet = undefined
      }
    }

    let last = 0
    let drivePath: ReturnType<typeof roadCurve> | undefined
    let frameChanged = 0
    let frameKey = ''
    let driveKey = ''
    let driveProgress = 0
    let refreshMotion = false
    const refresh = () => { refreshMotion = true }
    motion.addEventListener('change', refresh)
    document.fonts.addEventListener('loadingdone', refresh)
    let clock = 0
    let previousFrame = 0
    const onVisibility = () => { previousFrame = 0 }
    document.addEventListener('visibilitychange', onVisibility)
    renderer.setAnimationLoop(at => {
      if (lost || document.hidden || !viewportWidth) return
      const data = latest.current
      const elapsed = previousFrame ? at - previousFrame : 0
      previousFrame = at
      if (!data.paused) clock += elapsed
      const now = clock
      if (now - last < 32 && previous === data && !resized && !refreshMotion) return
      if (data.paused && previous && !resized && !refreshMotion) return
      if (previous !== data) {
        const key = JSON.stringify(data)
        if (key !== frameKey) {
          const route = data.drive ? JSON.stringify([data.drive.id, data.drive.points]) : ''
          if (route !== driveKey) {
            driveAt = now
            drivePath = data.drive ? roadCurve(data.drive.points) : undefined
            driveDuration = (drivePath?.getLength() ?? 0) > 9.1 ? 4500 : 3000
            driveKey = route
            driveProgress = data.drive?.progress ?? 0
          }
          sync(data, now)
          frameChanged = now
          frameKey = key
        }
        previous = data
      }
      const moving = data.drive !== undefined && data.drive.progress === undefined
      if (!resized && !refreshMotion && now !== frameChanged && (motion.matches || now - frameChanged > (moving ? driveDuration + 250 : 850))) return
      if (resized || refreshMotion) for (const entry of markers.values()) entry.size = undefined
      refreshMotion = false
      const transition = { wide: 800, alert: 600, assignment: 700, route: 850, site: 650, close: 800 }[data.shot]
      const ease = motion.matches || last === 0 || resized || now - frameChanged >= transition && data.shot !== 'route' ? 1 : 1 - Math.exp(-Math.min(now - last, 100) / (transition / 5))
      last = now
      resized = false
      lighting = T.MathUtils.lerp(lighting, data.night ? 1 : 0, motion.matches ? 1 : 1 - Math.exp(-elapsed / 120))
      sky.copy(daylight).lerp(darkness, lighting)
      fog.color.copy(sky)
      sun.color.copy(warm).lerp(moon, lighting)
      sun.intensity = T.MathUtils.lerp(1.95, .76, lighting)
      ambient.intensity = T.MathUtils.lerp(1.05, .50, lighting)
      for (const window of windows) window.emissiveIntensity = lighting * .9
      const positions = new Map([...markers].map(([id, entry]) => [id, entry.group.position.clone()]))
      for (const item of data.markers) {
        const entry = markers.get(item.id)
        if (!entry) continue
        entry.group.position.lerp(world(item.point), data.snapshot ? 1 : ease)
        if (item.selected && !motion.matches) {
          const landing = Math.min(1, (now - entry.appearedAt) / 650)
          entry.group.position.y = 7 * (1 - landing) ** 2
        }
      }
      const driver = data.drive && markers.get(data.drive.id)
      if (driver && drivePath?.curves.length) {
        driveProgress = data.drive?.progress === undefined
          ? motion.matches ? 1 : driveEase(drivePath, (now - driveAt) / driveDuration)
          : T.MathUtils.lerp(driveProgress, data.drive.progress, ease)
        const position = drivePath.getPointAt(driveProgress)
        const tangent = drivePath.getTangentAt(Math.min(1, driveProgress + .012))
        driver.group.position.copy(position).setY(0)
        const angle = Math.atan2(tangent.x, tangent.z)
        const offset = angle - driver.vehicle.rotation.y
        driver.vehicle.rotation.y += Math.atan2(Math.sin(offset), Math.cos(offset)) * (motion.matches ? 1 : .45)
      }
      if (!driver && data.featured) {
        const parked = markers.get(data.featured)
        const route = data.lines.find(line => line.id === 'active-route')
        if (parked && route) {
          const points = route.points.map(point => world(point))
          const destination = points.at(-1)!
          const lastTurn = points.reverse().find(point => !point.equals(destination))
          if (lastTurn) {
            const direction = destination.clone().sub(lastTurn)
            parked.vehicle.rotation.y = Math.atan2(direction.x, direction.z)
          }
        }
      }
      const points = data.markers.filter(item => data.shot === 'wide' || data.shot === 'close' && item.id === 'office' ||
        (data.shot === 'site' ? item.selected || item.id === data.featured :
          item.selected || (data.featured ? item.id === data.featured : item.id !== 'office'))).map(item => world(item.point, 2))
      for (const line of data.lines.filter(line => data.shot !== 'site' && data.shot !== 'close' && !line.id.startsWith('agenda-'))) {
        if (line.arc) points.push(...arc(line.points[0], line.points[1]).getPoints(8))
        else points.push(...line.points.map(point => world(point)))
      }
      const target = data.focus ? world(data.focus) : new T.Vector3()
      const bounds = new T.Box3()
      const direction = new T.Vector3(.36, .85, .79).normalize()
      const right = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), direction).normalize()
      const up = new T.Vector3().crossVectors(direction, right)
      if (data.shot === 'wide') points.push(new T.Vector3(-39, 0, -29), new T.Vector3(39, 0, 29), new T.Vector3(-39, 0, 29), new T.Vector3(39, 0, -29))
      if (data.shot === 'alert' || data.shot === 'site' || data.shot === 'close') points.push(target.clone().add(new T.Vector3(-6, 0, -6)), target.clone().add(new T.Vector3(6, 0, 6)))
      if (data.shot === 'route' && driver) points.push(driver.group.position.clone())
      for (const point of points) bounds.expandByPoint(point)
      const focus = points.length ? bounds.getCenter(new T.Vector3()) : target
      if (driver && data.shot === 'route') focus.lerp(driver.group.position, .25)
      if (data.shot === 'close') focus.lerp(target, .65)
      const halfFov = Math.tan(T.MathUtils.degToRad(camera.fov / 2))
      let distance = data.shot === 'site' ? 29 : 38
      for (const point of points) {
        const relative = point.clone().sub(focus)
        distance = Math.max(distance, relative.dot(direction) + Math.max(
          (Math.abs(relative.dot(right)) + 6) / (halfFov * camera.aspect * .88),
          (Math.abs(relative.dot(up)) + 6) / (halfFov * .88),
        ))
      }
      look.lerp(focus, ease)
      camera.position.lerp(focus.clone().addScaledVector(direction, distance), ease)
      camera.lookAt(look)
      const pixelsPerUnit = viewportHeight / (camera.position.distanceTo(look) * 2 * halfFov)
      const active = data.markers.find(item => item.selected)
      for (const [id, entry] of markers) {
        const scale = Math.max(1, 32 / (2.5 * pixelsPerUnit))
        entry.vehicle.scale.setScalar(scale)
        const parkedBeside = (data.shot === 'site' || data.shot === 'close') && active &&
          active.id !== id && entry.vehicle.children.length && entry.group.position.distanceToSquared(world(active.point)) < .1
        entry.vehicle.position.copy(right).multiplyScalar(parkedBeside ? (32 / pixelsPerUnit) : 0)
        for (const child of entry.vehicle.children) {
          if (child instanceof T.Mesh && child.name === 'headlamp') child.material.emissiveIntensity = lighting * 1.3
        }
      }
      pulse.visible = Boolean(active)
      if (active) {
        pulse.position.copy(world(active.point, .2))
        pulse.material.color.set(active.color)
        const phase = motion.matches ? .28 : .23 + Math.min(1, (now - frameChanged) / 850) * .32
        pulse.scale.setScalar(1 + phase * 2.7)
        pulse.material.opacity = .8 * (1 - phase)
      }
      const progress = (now - sent) / 650
      letter.visible = Boolean(packet && progress < 1 && !motion.matches)
      if (letter.visible && packet) {
        letter.position.copy(packet.getPointAt(progress))
        letter.quaternion.copy(camera.quaternion)
      }
      for (const [id, entry] of markers) {
        const heading = entry.group.position.clone().sub(positions.get(id)!)
        if (!data.snapshot && entry !== driver && heading.lengthSq() > .00003) entry.vehicle.rotation.y = Math.atan2(heading.x, heading.z)
      }
      renderer.render(scene, camera)
      const width = viewportWidth
      const height = viewportHeight
      const placed: DOMRect[] = legend ? [legend] : []
      const ordered = [...markers.values()].sort((a, b) => Number(b.tag.dataset.selected === 'true') - Number(a.tag.dataset.selected === 'true'))
      const screen = (point: T.Vector3) => {
        const p = point.project(camera)
        return new T.Vector3((p.x + 1) * width / 2, (1 - p.y) * height / 2, p.z)
      }
      const spacing = 8
      for (const entry of ordered) {
        entry.size ??= { width: entry.tag.offsetWidth, height: entry.tag.offsetHeight }
        if (!entry.vehicle.children.length && entry.tag.dataset.selected !== 'true') continue
        const base = screen(entry.group.position.clone().add(entry.vehicle.position))
        const size = entry.vehicle.children.length ? Math.max(14, pixelsPerUnit * entry.vehicle.scale.x * 1.35) : pixelsPerUnit
        placed.push(new DOMRect(base.x - size, base.y - size, size * 2, size * 1.4))
      }
      for (const { group, tag, vehicle, labelHeight, size } of ordered) {
        const anchor = group.position.clone().add(vehicle.position)
        const projected = screen(anchor.clone().add(new T.Vector3(0, labelHeight, 0)))
        const { x, y } = projected
        const { width: w, height: h } = size!
        const left = Math.max(12, Math.min(width - w - 12, x - w / 2))
        const clamp = (top: number) => Math.max(12, Math.min(height - h - 12, top))
        const positions = [clamp(y - h / 2), ...placed.flatMap(other => [clamp(other.top - h - spacing), clamp(other.bottom + spacing)])]
        positions.sort((a, b) => Math.abs(a + h / 2 - y) - Math.abs(b + h / 2 - y))
        const fittingTop = positions.find(value => !placed.some(other =>
          left < other.right + spacing && left + w > other.left - spacing && value < other.bottom + spacing && value + h > other.top - spacing))
        const top = fittingTop ?? (tag.dataset.selected === 'true' ? clamp(y - h / 2) : undefined)
        const visible = tag.dataset.selected === 'true' || projected.z >= -1 && projected.z <= 1 && w <= width - 24 && x >= 0 && x <= width && y >= 0 && y <= height && top !== undefined
        tag.style.visibility = visible ? 'visible' : 'hidden'
        if (!visible || top === undefined) continue
        tag.style.transform = `translate(${left}px, ${top}px)`
        const offset = screen(anchor).y - (top + h / 2)
        tag.style.setProperty('--leader', `${Math.max(0, Math.abs(offset) - h / 2)}px`)
        tag.style.setProperty('--leader-x', `${Math.min(w - 5, Math.max(5, x - left))}px`)
        tag.dataset.leader = offset < 0 ? 'above' : 'below'
        placed.push(new DOMRect(left, top, w, h))
      }
      if (!renderer.getContext().isContextLost() && renderer.domElement.width > 0) host.dataset.ready = 'true'
    })
    return () => {
      resize.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      motion.removeEventListener('change', refresh)
      document.fonts.removeEventListener('loadingdone', refresh)
      sun.shadow.dispose()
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
