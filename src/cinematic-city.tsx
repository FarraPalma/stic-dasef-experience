import { useEffect, useRef, type ReactNode } from 'react'
import * as T from 'three'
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
  const surfaces = new Map<number, T.Matrix4[]>()
  function box(width: number, height: number, depth: number, at: T.Vector3, color: number) {
    const matrices = surfaces.get(color) ?? []
    matrices.push(new T.Matrix4().makeScale(width, height, depth).setPosition(at))
    surfaces.set(color, matrices)
  }
  box(260, 1, 240, new T.Vector3(0, -.55, 0), 0xd5ddd2)
  for (let i = -1; i < 10; i++) {
    box(2.9, .10, 89, world([i, 4], .005), 0xe7e8df)
    box(101, .10, 2.9, world([4, i], .005), 0xe7e8df)
    box(2.18, .07, 89, world([i, 4], .04), 0x929d9e)
    box(101, .07, 2.18, world([4, i], .04), 0x929d9e)
    for (let j = 0; j < 9; j++) {
      box(.045, .01, 1.9, world([i, j + .5], .081), 0xe7e8df)
      box(1.9, .01, .045, world([j + .5, i], .081), 0xe7e8df)
      if ((i + j) % 3 === 0) for (let stripe = -2; stripe <= 2; stripe++) {
        box(.23, .012, .52, world([i + stripe * .043, j + .18], .085), 0xf3f3ec)
      }
    }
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

  for (const point of riverPoints) {
    const x = point.x / 9 + 4.5
    const y = 4 - point.z / 9
    if (Math.abs(x - Math.round(x)) < .07) {
      box(2.15, .12, 7.3, point.clone().setY(.16), 0x929d9e)
      for (const side of [-1, 1]) box(.14, .28, 7.3, point.clone().add(new T.Vector3(side * 1.13, .22, 0)), 0xe7e8df)
    }
    if (Math.abs(y - Math.round(y)) < .07) {
      box(7.3, .12, 2.15, point.clone().setY(.16), 0x929d9e)
      for (const side of [-1, 1]) box(7.3, .28, .14, point.clone().add(new T.Vector3(0, .22, side * 1.13)), 0xe7e8df)
    }
  }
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
        const family = Math.floor(shade) % 3
        const height = 1.45 + shade * .22
        const width = [2.4, 2.75, 2.1][family]
        const depth = [2.7, 2.0, 2.55][family]
        box(width, height, depth, ground.clone().setY(height / 2), [0xd9cbb9, 0xd5dfd9, 0xd6c6bd][family])
        box(width + .16, .15, depth + .16, ground.clone().setY(height), 0xece9df)
        box(width * .36, .35, depth * .34, ground.clone().setY(height + .22), 0xaab4af)
        for (let floor = .75; floor < height - .35; floor += .8) {
          for (const offset of [-.30, 0, .30]) {
            box(.30, .30, .03, ground.clone().add(new T.Vector3(width * offset, floor, depth / 2)), 0x647c82)
            box(.03, .30, .30, ground.clone().add(new T.Vector3(width / 2, floor, depth * offset)), 0x647c82)
          }
        }
        box(.48, .63, .035, ground.clone().add(new T.Vector3(0, .32, depth / 2)), 0x647c82)
      }
    }
  }
  box(3.2, 4.7, 3.2, world(office, 2.35).add(new T.Vector3(2.7, 0, -2.7)), 0x102638)
  box(3.4, .35, 3.4, world(office, 4.75).add(new T.Vector3(2.7, 0, -2.7)), 0xa7ebd8)
  for (const [color, matrices] of surfaces) {
    const mesh = new T.InstancedMesh(block, new T.MeshStandardMaterial({ color }), matrices.length)
    matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix))
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
  }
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
  const labelHeight = data.id === 'office' ? 5.4 : 3.7
  const vehicle = new T.Group()
  if (data.selected) group.add(foot, tip, head)
  else {
    foot.geometry.dispose()
    tip.geometry.dispose()
    head.geometry.dispose()
    if (data.id !== 'office') {
      function part(size: [number, number, number], position: [number, number, number], tint: number) {
        const mesh = new T.Mesh(block, new T.MeshStandardMaterial({ color: tint }))
        mesh.scale.set(...size)
        mesh.position.set(...position)
        vehicle.add(mesh)
      }
      part([1.45, .95, 1.65], [0, .82, -.43], 0xf7faf8)
      part([1.43, .76, .83], [0, .69, .77], 0xf7faf8)
      part([1.28, .42, .65], [0, 1.04, .62], 0x294653)
      part([1.50, .18, 2.51], [0, .55, -.04], 0x0d8078)
      for (const x of [-.69, .69]) for (const z of [-.79, .75]) {
        const wheel = new T.Mesh(new T.CylinderGeometry(.28, .28, .19, 12), new T.MeshStandardMaterial({ color: 0x26373e }))
        wheel.rotation.z = Math.PI / 2
        wheel.position.set(x, .28, z)
        vehicle.add(wheel)
      }
      const shadow = new T.Mesh(new T.CircleGeometry(1, 20), new T.MeshBasicMaterial({ color: 0x102638, transparent: true, opacity: .20, depthWrite: false }))
      shadow.rotation.x = -Math.PI / 2
      shadow.position.y = .27
      shadow.scale.set(.95, 1.45, 1)
      vehicle.add(shadow)
      group.add(vehicle)
    }
    group.add(new T.Mesh(new T.BufferGeometry(), color))
  }
  return { group, tag, color, vehicle, labelHeight, appearedAt: 0 }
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
    scene.fog = new T.Fog(0xe4e7de, 152, 300)
    const camera = new T.PerspectiveCamera(36, 1, .2, 300)
    camera.position.set(45, 80, 110)
    const look = new T.Vector3()
    const sun = new T.DirectionalLight(0xfff8ef, 1.85)
    sun.position.set(-35, 62, 24)
    sun.castShadow = true
    Object.assign(sun.shadow.camera, { left: -52, right: 52, top: 52, bottom: -52, far: 145 })
    sun.shadow.mapSize.set(1024, 1024)
    sun.shadow.normalBias = .12
    scene.add(sun, new T.HemisphereLight(0xffffff, 0xa5b7ba, 1.25))
    city(scene)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.needsUpdate = true
    const labels = document.createElement('div')
    labels.className = 'cinematic-labels'
    host.append(renderer.domElement, labels)
    const lostContext = () => { delete host.dataset.ready }
    renderer.domElement.addEventListener('webglcontextlost', lostContext)
    const resize = new ResizeObserver(() => {
      const width = host.clientWidth
      const height = host.clientHeight
      camera.aspect = width / Math.max(height, 1)
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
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
        const segments = line.arc ? arc(line.points[0], line.points[1]).getPoints(28) : line.points.map(point => world(point, .27))
        const paths = new T.CurvePath<T.Vector3>()
        segments.slice(1).forEach((end, index) => {
          if (!end.equals(segments[index])) paths.add(new T.LineCurve3(segments[index], end))
        })
        if (!paths.curves.length) {
          lines.delete(line.id)
          continue
        }
        const agenda = line.id.startsWith('agenda-')
        const material = new T.MeshBasicMaterial({ color: line.color, transparent: agenda || Boolean(line.arc),
          opacity: agenda ? .72 : .94, depthTest: agenda || Boolean(line.arc) })
        const object = new T.Mesh(new T.BufferGeometry(), material)
        if (agenda) {
          for (let start = 0; start < paths.getLength(); start += 1.2) {
            const dash = new T.LineCurve3(paths.getPointAt(start / paths.getLength()), paths.getPointAt(Math.min(1, (start + .63) / paths.getLength())))
            object.add(new T.Mesh(new T.TubeGeometry(dash, 1, .10, 4), material))
          }
        } else {
          object.geometry = new T.TubeGeometry(paths, 48, line.arc ? .09 : .24, 6)
          if (!line.arc) {
            const border = new T.Mesh(new T.TubeGeometry(paths, 48, .35, 6), new T.MeshBasicMaterial({ color: 0x102638, depthTest: false }))
            border.renderOrder = 2
            object.renderOrder = 3
            object.add(border)
          }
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
      const positions = new Map([...markers].map(([id, entry]) => [id, entry.group.position.clone()]))
      for (const item of data.markers) {
        const entry = markers.get(item.id)
        if (!entry) continue
        entry.group.position.lerp(world(item.point), ease)
        if (item.selected && !motion.matches) {
          const landing = Math.min(1, (now - entry.appearedAt) / 650)
          entry.group.position.y = 7 * (1 - landing) ** 2
        }
      }
      if (data.drive) {
        const [from, corner, to] = data.drive.points.map(point => world(point))
        const first = from.distanceTo(corner)
        const length = first + corner.distanceTo(to)
        const distance = Math.min(1, motion.matches ? 1 : (now - driveAt) / 3200) * length
        const point = distance < first ? from.lerp(corner, distance / first) :
          corner.lerp(to, length === first ? 1 : (distance - first) / (length - first))
        markers.get(data.drive.id)?.group.position.copy(point)
      }
      const points = data.markers.filter(item => item.id !== 'office').map(item => world(item.point, 2))
      for (const line of data.lines.filter(line => !line.id.startsWith('agenda-'))) {
        if (line.arc) points.push(...arc(line.points[0], line.points[1]).getPoints(8))
        else points.push(...line.points.map(point => world(point)))
      }
      const target = data.focus ? world(data.focus) : new T.Vector3()
      const bounds = new T.Box3()
      const direction = new T.Vector3(.36, .85, .79).normalize()
      const right = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), direction).normalize()
      const up = new T.Vector3().crossVectors(direction, right)
      if (data.shot === 'wide') points.push(new T.Vector3(-39, 0, -29), new T.Vector3(39, 0, 29), new T.Vector3(-39, 0, 29), new T.Vector3(39, 0, -29))
      if (data.shot === 'alert' || data.shot === 'site') points.push(target.clone().addScalar(-8), target.clone().addScalar(8))
      for (const point of points) bounds.expandByPoint(point)
      const focus = points.length ? bounds.getCenter(new T.Vector3()) : target
      const halfFov = Math.tan(T.MathUtils.degToRad(camera.fov / 2))
      let distance = 42
      for (const point of points) {
        const relative = point.clone().sub(focus)
        distance = Math.max(distance, relative.dot(direction) + Math.max(
          (Math.abs(relative.dot(right)) + 6) / (halfFov * camera.aspect * .91),
          (Math.abs(relative.dot(up)) + 6) / (halfFov * .79),
        ))
      }
      look.lerp(focus, ease)
      camera.position.lerp(focus.clone().addScaledVector(direction, distance), ease)
      camera.lookAt(look)
      const pixelsPerUnit = host.clientHeight / (distance * 2 * halfFov)
      for (const entry of markers.values()) entry.vehicle.scale.setScalar(Math.max(1, 31 / (2.5 * pixelsPerUnit)))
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
      for (const [id, entry] of markers) {
        const heading = entry.group.position.clone().sub(positions.get(id)!)
        if (heading.lengthSq() > .00003) entry.vehicle.rotation.y = Math.atan2(heading.x, heading.z)
      }
      renderer.render(scene, camera)
      const width = host.clientWidth
      const height = host.clientHeight
      const placed: DOMRect[] = []
      const ordered = [...markers.values()].sort((a, b) => Number(b.tag.dataset.selected === 'true') - Number(a.tag.dataset.selected === 'true'))
      for (const { group, tag, labelHeight } of ordered) {
        const projected = group.position.clone().add(new T.Vector3(0, labelHeight, 0)).project(camera)
        const x = (projected.x + 1) * width / 2
        const y = (1 - projected.y) * height / 2
        const w = tag.offsetWidth
        const h = tag.offsetHeight
        const left = Math.max(12, Math.min(width - w - 12, x - w / 2))
        const clamp = (top: number) => Math.max(10, Math.min(height - h - 12, top))
        const positions = [clamp(y - h / 2), ...placed.flatMap(other => [clamp(other.top - h - 7), clamp(other.bottom + 7)])]
        positions.sort((a, b) => Math.abs(a + h / 2 - y) - Math.abs(b + h / 2 - y))
        const top = positions.find(value => !placed.some(other =>
          left < other.right + 5 && left + w > other.left - 5 && value < other.bottom + 5 && value + h > other.top - 5))
        const visible = projected.z >= -1 && projected.z <= 1 && x >= 0 && x <= width && y >= 0 && y <= height && top !== undefined
        tag.style.visibility = visible ? 'visible' : 'hidden'
        if (!visible || top === undefined) continue
        tag.style.transform = `translate(${left}px, ${top}px)`
        const offset = y - (top + h / 2)
        tag.style.setProperty('--leader', `${Math.max(0, Math.abs(offset) - h / 2)}px`)
        tag.style.setProperty('--leader-x', `${Math.min(w - 5, Math.max(5, x - left))}px`)
        tag.dataset.leader = offset < 0 ? 'above' : 'below'
        placed.push(new DOMRect(left, top, w, h))
      }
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
