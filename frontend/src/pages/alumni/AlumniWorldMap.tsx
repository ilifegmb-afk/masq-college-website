import type { AlumniChapter } from '@/types/alumni'

/** Rough outlines of the land, as [longitude, latitude] corners: enough for a map made of dots. */
const LAND: [number, number][][] = [
  // North and Central America
  [[-168, 66], [-156, 71], [-125, 70], [-95, 69], [-82, 73], [-62, 60], [-56, 52], [-66, 45], [-75, 36], [-81, 25], [-90, 29], [-97, 26], [-97, 19], [-87, 21], [-83, 10], [-78, 8], [-86, 12], [-105, 20], [-117, 32], [-124, 40], [-124, 49], [-135, 58], [-152, 60], [-165, 55]],
  // Greenland
  [[-52, 61], [-43, 60], [-22, 70], [-20, 80], [-60, 80], [-52, 68]],
  // South America
  [[-78, 8], [-62, 11], [-50, 1], [-35, -6], [-40, -22], [-58, -38], [-68, -55], [-74, -50], [-71, -18], [-81, -5]],
  // Africa
  [[-17, 15], [-10, 30], [-6, 36], [10, 37], [32, 31], [43, 12], [51, 12], [40, -5], [35, -24], [20, -35], [12, -18], [9, 4], [-8, 4]],
  // Europe and Asia
  [[-9, 37], [-9, 43], [-2, 48], [8, 54], [5, 62], [25, 71], [60, 70], [105, 77], [140, 72], [180, 68], [170, 60], [156, 51], [135, 44], [127, 35], [122, 31], [108, 18], [109, 12], [105, 9], [100, 14], [103, 1], [98, 8], [94, 16], [87, 22], [80, 14], [77, 8], [73, 18], [67, 25], [57, 25], [59, 22], [44, 12], [35, 28], [36, 36], [27, 37], [23, 36], [19, 42], [13, 45], [18, 40], [12, 38], [8, 44], [0, 39]],
  // Great Britain, Japan, Indonesia and New Guinea, Madagascar, Australia, New Zealand
  [[-5, 50], [1, 51], [-2, 58], [-6, 57]],
  [[130, 31], [141, 36], [145, 44], [140, 42], [135, 36]],
  [[95, 5], [106, -6], [96, 0]],
  [[109, 1], [117, 7], [119, 1], [115, -4], [110, -2]],
  [[131, -1], [150, -6], [147, -10], [138, -8]],
  [[44, -25], [50, -15], [48, -13], [43, -17]],
  [[114, -22], [131, -12], [136, -12], [142, -11], [153, -27], [146, -39], [131, -32], [115, -34]],
  [[167, -46], [175, -37], [178, -38], [171, -44]],
]

/** The map's left edge (longitude) and top edge (latitude); one unit on the map is one degree. */
const WEST = -170
const NORTH = 80
const WIDTH = 360
const HEIGHT = 136
const DOT_SPACING = 2.6

function isLand(lon: number, lat: number) {
  return LAND.some((shape) => {
    let inside = false
    for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
      const [xi, yi] = shape[i]
      const [xj, yj] = shape[j]
      if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside
    }
    return inside
  })
}

/** All the dots as one path (a zero-length line with a round end is a dot), worked out once. */
const DOTS = (() => {
  let path = ''
  for (let y = DOT_SPACING / 2; y < HEIGHT; y += DOT_SPACING) {
    for (let x = DOT_SPACING / 2; x < WIDTH; x += DOT_SPACING) {
      if (isLand(x + WEST, NORTH - y)) path += `M${x.toFixed(1)} ${y.toFixed(1)}h0`
    }
  }
  return path
})()

const toPoint = ([lat, lon]: [number, number]) => ({ x: lon - WEST, y: NORTH - lat })

interface AlumniWorldMapProps {
  /** [latitude, longitude] of the college. */
  campus: [number, number]
  chapters: AlumniChapter[]
  className?: string
}

/**
 * A faint dotted world map, made to sit behind other content, with the college and every chapter marked on it by a
 * dot. The chapter dots send out a slow ring (not with reduced motion). It fits inside its box without being cut off.
 */
export function AlumniWorldMap({ campus, chapters, className }: AlumniWorldMapProps) {
  const home = toPoint(campus)

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMid meet" aria-hidden className={className}>
      <path d={DOTS} stroke="currentColor" strokeWidth={1.1} strokeLinecap="round" className="text-primary/15" />

      {chapters.map((chapter) => {
        const { x, y } = toPoint(chapter.location)
        return (
          <g key={chapter.id} className="fill-secondary">
            <circle cx={x} cy={y} r={2.2} className="origin-center animate-ping opacity-40 [transform-box:fill-box] motion-reduce:hidden" />
            <circle cx={x} cy={y} r={1.3} />
          </g>
        )
      })}

      <circle cx={home.x} cy={home.y} r={3} className="fill-primary/20" />
      <circle cx={home.x} cy={home.y} r={1.6} className="fill-primary" />
    </svg>
  )
}
