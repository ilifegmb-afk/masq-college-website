import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { useMotionValue } from 'motion/react'
import type { MotionValue } from 'motion/react'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

/** How strongly the card is pulled back to rest. Higher swings faster. */
const STIFFNESS = 90
/** How quickly the swinging dies away. Lower swings for longer. */
const DAMPING = 4
/** How hard the mouse pushes the card. */
const PUSH = 5
/**
 * The fastest the card may turn, in degrees per second, and the furthest it may swing, in degrees.
 * MAX_SPEED is set so that even a fast flick swings out to about MAX_ANGLE and turns back by itself,
 * instead of stopping dead at the limit.
 */
const MAX_SPEED = 120
const MAX_ANGLE = 14

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value))

/**
 * A damped spring for the card's angle. It runs frame by frame only while the card is moving, and stops
 * by itself once the card is still. The angle is in degrees; positive turns clockwise.
 */
function createPendulum(angle: MotionValue<number>) {
  let speed = 0
  let frame = 0
  let lastTime = 0

  const step = (now: number) => {
    // Seconds since the last frame, capped so a background tab does not make the card jump.
    const dt = Math.min((now - lastTime) / 1000, 1 / 30)
    lastTime = now

    // Pulled back towards rest by the spring, slowed down by friction.
    speed += (-STIFFNESS * angle.get() - DAMPING * speed) * dt
    const unclamped = angle.get() + speed * dt
    const next = clamp(unclamped, MAX_ANGLE)
    // At the limit, stop moving outwards so the spring can bring it straight back.
    if (next !== unclamped) speed = 0
    angle.set(next)

    // Close enough to still that nobody could see it move: stop, so nothing runs on each frame.
    if (Math.abs(next) < 0.1 && Math.abs(speed) < 1) {
      angle.set(0)
      speed = 0
      frame = 0
      return
    }
    frame = requestAnimationFrame(step)
  }

  return {
    /** Sets the card turning, in degrees per second (negative turns anticlockwise). */
    push(amount: number) {
      speed = clamp(speed + amount, MAX_SPEED)
      if (!frame) {
        lastTime = performance.now()
        frame = requestAnimationFrame(step)
      }
    },
    stop() {
      cancelAnimationFrame(frame)
      frame = 0
    },
  }
}

export interface Swing {
  /** The swing's extra tilt in degrees. Put it on the card: style={{ rotate: angle }}, with origin-top. */
  angle: MotionValue<number>
  /** Put on the card, with onPointerMove. Measures the card once as the mouse arrives. */
  onPointerEnter: (event: ReactPointerEvent<HTMLElement>) => void
  /** Put on the card. Moving the mouse across it pushes it. */
  onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void
  /** Sets the card swinging without the mouse (degrees per second), e.g. when it first appears. */
  push: (amount: number) => void
}

/**
 * Makes an element swing like a card hanging from a pin at its top centre. Moving the mouse across it
 * pushes it the way the mouse is going, and it swings back and forth until it comes to rest.
 * Only the mouse pushes it; a tap on a touch screen just follows the link. With reduced motion it stays still.
 */
export function useSwing(): Swing {
  const angle = useMotionValue(0)
  const [pendulum] = useState(() => createPendulum(angle))
  const reducedMotion = usePrefersReducedMotion()
  // The card's box, measured as the mouse arrives rather than on every move (measuring can force a layout).
  const box = useRef<DOMRect | null>(null)

  useEffect(() => pendulum.stop, [pendulum])

  const push = useCallback(
    (amount: number) => {
      if (!reducedMotion) pendulum.push(amount)
    },
    [pendulum, reducedMotion],
  )

  const onPointerEnter = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    box.current = event.currentTarget.getBoundingClientRect()
  }, [])

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (event.pointerType !== 'mouse') return
      box.current ??= event.currentTarget.getBoundingClientRect()
      const { left, top, width, height } = box.current
      // Where the mouse is: left or right of the pin (-0.5 to 0.5), and how far below it (0 to 1). Clamped,
      // because the box is out of date if the page scrolled while the mouse was over the card.
      const across = clamp((event.clientX - left) / width - 0.5, 0.5)
      const below = Math.max(0, Math.min(1, (event.clientY - top) / height))
      // A sideways push turns the card more the further below the pin it lands; an up or down push turns it
      // when it lands to one side of the pin. Pushing the bottom to the right turns the card anticlockwise.
      push((across * event.movementY - below * event.movementX) * PUSH)
    },
    [push],
  )

  return { angle, onPointerEnter, onPointerMove, push }
}
