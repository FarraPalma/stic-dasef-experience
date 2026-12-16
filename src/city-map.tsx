import type { Point } from './scenarios'

export const cityWidth = 640
export const cityHeight = 406

export function project([x, y]: Point): Point {
  return [92 + 49 * x + 21 * y, 275 + 16 * x - 32 * y]
}

export function streetRoute(points: Point[]) {
  return points.map((point, index) => {
    if (!index) return 'M' + project(point)
    return 'L' + project([point[0], points[index - 1][1]]) + 'L' + project(point)
  }).join(' ')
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
    <path d="M0 235C120 198 180 170 218 99S300 20 430 0H330C258 20 215 36 183 94S90 175 0 202Z" fill="#a5cbce" />
    {Array.from({ length: 10 }, (_, index) => {
      const i = index - 1
      return <g key={i} fill="none" stroke="#929d9e" strokeWidth="7">
        <path d={'M' + project([i, -1]) + 'L' + project([i, 8])} />
        <path d={'M' + project([-1, i]) + 'L' + project([9, i])} />
      </g>
    })}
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
