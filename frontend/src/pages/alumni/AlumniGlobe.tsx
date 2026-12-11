import { useEffect, useRef } from 'react'
import createGlobe from 'cobe'
import type { Marker } from 'cobe'
import { useMotionValue, useSpring } from 'motion/react'
import { usePrefersReducedMotion } from '@/hooks'
import { cn } from '@/lib'
import type { AlumniChapter } from '@/types/alumni'

/** How much a drag turns the globe: a larger number turns it less. */
const MOVEMENT_DAMPING = 1400
/** How far the globe turns by itself each frame. */
const SPIN_SPEED = 0.003

// The brand colours as cobe takes them (0 to 1): --color-primary #2f57ef for the college, --color-secondary #b966e7
// for the chapters.
const CAMPUS_COLOUR: [number, number, number] = [47 / 255, 87 / 255, 239 / 255]
const CHAPTER_COLOUR: [number, number, number] = [185 / 255, 102 / 255, 231 / 255]

/** The turn (cobe's phi) that brings a longitude to the front of the globe. */
const phiFacing = (longitude: number) => Math.PI - ((longitude * Math.PI) / 180 - Math.PI / 2)

interface AlumniGlobeProps {
  /** [latitude, longitude] of the college: a larger blue dot, turned to the front at first. */
  campus: [number, number]
  /** Each chapter's city is a violet dot. */
  chapters: AlumniChapter[]
  className?: string
}

/**
 * A dotted globe that turns slowly, with the college and the alumni chapters marked on it. It can be dragged
 * sideways to turn it. From Magic UI: https://magicui.design/docs/components/globe (drawn with cobe, in WebGL).
 *
 * Adapted for this page: brand colours, it starts with the college facing the visitor, it only draws while it is on
 * screen, it stays still (but can still be dragged) for visitors who prefer reduced motion, and a vertical swipe over
 * it still scrolls the page on phones.
 */
export function AlumniGlobe({ campus, chapters, className }: AlumniGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  /** Where the pointer was pressed, while the globe is being dragged. */
  const pointerX = useRef<number | null>(null)
  const reducedMotion = usePrefersReducedMotion()
  const dragTurn = useMotionValue(0)
  const smoothDragTurn = useSpring(dragTurn, { mass: 1, damping: 30, stiffness: 100 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let width = canvas.offsetWidth
    let phi = phiFacing(campus[1])
    const markers: Marker[] = [
      { location: campus, size: 0.09, color: CAMPUS_COLOUR },
      ...chapters.map((chapter) => ({ location: chapter.location, size: 0.06 })),
    ]

    let globe: ReturnType<typeof createGlobe>
    try {
      globe = createGlobe(canvas, {
        width: width * 2,
        height: width * 2,
        devicePixelRatio: 2,
        phi,
        theta: 0.25,
        dark: 0,
        diffuse: 0.4,
        mapSamples: 16000,
        mapBrightness: 1.2,
        baseColor: [1, 1, 1],
        markerColor: CHAPTER_COLOUR,
        glowColor: [1, 1, 1],
        markers,
        onRender: (state) => {
          if (pointerX.current === null && !reducedMotion) phi += SPIN_SPEED
          state.phi = phi + smoothDragTurn.get()
          state.width = width * 2
          state.height = width * 2
        },
      })
    } catch {
      // The browser cannot draw WebGL (hardware acceleration is off, or the graphics driver is blocked). cobe throws
      // then; without this the whole page would go blank. The page goes on without the globe.
      return
    }

    const onResize = () => {
      width = canvas.offsetWidth
    }
    window.addEventListener('resize', onResize)

    // Draws only while the globe is on screen.
    const observer = new IntersectionObserver(([entry]) => globe.toggle(entry.isIntersecting))
    observer.observe(canvas)

    // Fades in once the first frame is drawn.
    const frame = requestAnimationFrame(() => {
      canvas.style.opacity = '1'
    })

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', onResize)
      globe.destroy()
    }
  }, [campus, chapters, reducedMotion, smoothDragTurn])

  const setDragging = (x: number | null) => {
    pointerX.current = x
    if (canvasRef.current) canvasRef.current.style.cursor = x === null ? 'grab' : 'grabbing'
  }

  const dragTo = (x: number) => {
    if (pointerX.current === null) return
    dragTurn.set(dragTurn.get() + (x - pointerX.current) / MOVEMENT_DAMPING)
  }

  return (
    <div className={cn('relative aspect-square w-full', className)}>
      <canvas
        ref={canvasRef}
        aria-hidden
        onPointerDown={(event) => setDragging(event.clientX)}
        onPointerUp={() => setDragging(null)}
        onPointerOut={() => setDragging(null)}
        onMouseMove={(event) => dragTo(event.clientX)}
        onTouchMove={(event) => event.touches[0] && dragTo(event.touches[0].clientX)}
        className="size-full cursor-grab touch-pan-y opacity-0 transition-opacity duration-700 contain-[layout_paint_size]"
      />
    </div>
  )
}
