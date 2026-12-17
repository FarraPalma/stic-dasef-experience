import { notices, type Point } from './scenarios'
import type { Demo } from './demo'
import type { CityFrame } from './cinematic-city'

export const cityWidth = 640
export const cityHeight = 406

export function project([x, y]: Point): Point {
  return [92 + 49 * x + 21 * y, 275 + 16 * x - 32 * y]
}

export const cityStreets = Array.from({ length: 11 }, (_, i) => i - 1)
export const riverCourse: Point[] = [[-1, 4.8], [1, 5.2], [2.6, 6.2], [4.3, 6], [6.3, 6.7], [9.8, 8.6]]
const edge = { left: -1, right: 9, top: -1, bottom: 8 }

const samePoint = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1]
const length = (a: Point, b: Point) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])

function access(point: Point, axis: 0 | 1, street: number): Point {
  return axis === 0 ? [street, point[1]] : [point[0], street]
}

function compact(points: Point[]) {
  const unique = points.filter((point, index) => !index || !samePoint(point, points[index - 1]))
  return unique.filter((point, index) => {
    const a = unique[index - 1], b = unique[index + 1]
    return !a || !b || ![0, 1].some(axis => a[axis] === point[axis] && point[axis] === b[axis])
  })
}

export function cityRoute(from: Point, to: Point): Point[] {
  if (samePoint(from, to)) return []
  if ([from, to].some(([x, y]) => x < edge.left || x > edge.right || y < edge.top || y > edge.bottom)) return []
  // En esta cuadrícula todas las calles que cruzan el río tienen puente.
  // Los recorridos entre calles pueden reducirse a una intersección o a dos giros.
  const entries = ([0, 1] as const).map(axis => ({ axis, street: Math.round(from[axis]) }))
  const exits = ([0, 1] as const).map(axis => ({ axis, street: Math.round(to[axis]) }))
  const candidates: { points: Point[]; length: number }[] = []
  for (const entry of entries) for (const exit of exits) {
    const first = access(from, entry.axis, entry.street)
    const last = access(to, exit.axis, exit.street)
    const add = (turns: Point[]) => {
      const points = [from, first, ...turns, last, to]
      const total = points.slice(1).reduce((sum, point, index) => sum + length(point, points[index]), 0)
      candidates.push({ points: compact(points), length: total })
    }
    if (entry.axis !== exit.axis) add([access(last, entry.axis, entry.street)])
    else if (entry.street === exit.street) add([])
    else for (const cross of cityStreets) {
      if (entry.axis === 0 && cross > edge.bottom) continue
      const axis = entry.axis === 0 ? 1 : 0
      add([access(first, axis, cross), access(last, axis, cross)])
    }
  }
  return candidates.sort((a, b) => a.length - b.length || a.points.length - b.points.length)[0]?.points ?? []
}

export function routePosition(points: Point[], progress: number): Point | undefined {
  if (points.length < 2) return points[0]
  const segments = points.slice(1).map((point, index) => length(points[index], point))
  let remaining = segments.reduce((sum, segment) => sum + segment, 0) * progress
  for (const [index, segment] of segments.entries()) {
    if (remaining <= segment) {
      const a = points[index], b = points[index + 1]
      const portion = remaining / segment
      return [a[0] + (b[0] - a[0]) * portion, a[1] + (b[1] - a[1]) * portion]
    }
    remaining -= segment
  }
  return points.at(-1)
}

export function streetRoute(points: Point[]) {
  return points.map((point, index) => (index ? 'L' : 'M') + project(point)).join(' ')
}

export function connection(from: Point, to: Point) {
  const [x, y] = project(from)
  const [endX, endY] = project(to)
  return `M${x},${y} Q${(x + endX) / 2},${Math.min(y, endY) - 48} ${endX},${endY}`
}

function building(x: number, y: number, width: number, depth: number, height: number, shade: number) {
  const [a, b, c, d] = [[x, y], [x + width, y], [x + width, y + depth], [x, y + depth]]
    .map(([left, top]) => project([left, top]))
  const roof = ([left, top]: Point): Point => [left, top - height]
  return <g key={x + ':' + y}>
    <polygon points={[a, b, c, d].map(([left, top]) => [left + 6, top + 5].join(',')).join(' ')} fill="#36554a" opacity=".14" />
    <polygon points={[a, b, roof(b), roof(a)].join(' ')} fill={shade ? '#849a92' : '#9aaca3'} />
    <polygon points={[b, c, roof(c), roof(b)].join(' ')} fill={shade ? '#a0b2aa' : '#b5c3ba'} />
    <polygon points={[a, b, c, d].map(roof).join(' ')} fill={shade ? '#e5ece5' : '#f6f7ee'} stroke="#ffffff80" />
  </g>
}

const blocks = Array.from({ length: 10 }, (_, x) => Array.from({ length: 8 }, (_, y) => ({
  x: x - 1, y: y - 1, style: (x * 19 + y * 7 + x * y) % 17,
}))).flat().sort((a, b) => project([a.x, a.y])[1] - project([b.x, b.y])[1])

export function CityMap() {
  return <>
    <rect width={cityWidth} height={cityHeight} fill="#dbe8dc" />
    {cityStreets.map(i => <g key={i} fill="none" stroke="#929d9e" strokeWidth="7">
        <path d={'M' + project([i, -1]) + 'L' + project([i, 8])} />
        <path d={'M' + project([-1, i]) + 'L' + project([9, i])} />
      </g>)}
    <path d={streetRoute(riverCourse)} stroke="#a5cbce" strokeWidth="18" fill="none" />
    {cityStreets.map(i => <g key={'bridge-' + i} stroke="#929d9e" strokeWidth="4" fill="none">
      <path d={streetRoute([[i, -1], [i, 8]])} /><path d={streetRoute([[-1, i], [9, i]])} />
    </g>)}
    {blocks.filter(({ x, y }) => !(y >= 5 && x <= 2)).map(({ x, y, style }) =>
      <polygon key={x + ':' + y} points={[[.09,.09],[.91,.09],[.91,.91],[.09,.91]].map(([a,b]) => project([x + a,y + b]).join(',')).join(' ')} fill={style < 4 ? '#b7d2b8' : '#cddbd0'} />)}
    {blocks.filter(({ x, y }) => !(y >= 5 && x <= 2)).map(({ x, y, style }) => {
      if (style < 4) {
        const [left, top] = project([x + .42, y + .42])
        return <g key={x + ':' + y}><ellipse cx={left + 4} cy={top} rx="10" ry="5" fill="#7fa48a" /><circle cx={left} cy={top - 7} r="8" fill="#7ba88a" /><circle cx={left + 13} cy={top - 6} r="5" fill="#95bba0" /></g>
      }
      return building(x + .19, y + .20, style % 2 ? .56 : .48, .55, 10 + style * 1.65, style % 2)
    })}
  </>
}

export function cityMessage(state: Demo, message: Demo['messages'][number] | undefined, technician: Point, index: number): CityFrame['message'] {
  const office: Point = [3, 5]
  const destination = notices[state.type].location
  if (!message && !state.report) return
  const from = message?.from === 'client' ? destination : state.report || message?.from === 'office' || message?.from === 'manager' ? technician : office
  const to = message?.from === 'worker' ? technician : message?.from === 'agent' ? destination : office
  if (samePoint(from, to)) return
  return { id: state.type + ':' + index + ':' + Boolean(state.report), from, to, color: '#0d8078' }
}
