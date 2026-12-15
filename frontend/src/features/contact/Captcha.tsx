import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { FiAlertCircle, FiRefreshCw } from 'react-icons/fi'
import { cn, easeSmooth } from '@/lib'
import { CAPTCHA_LENGTH } from './captchaCode'

interface CaptchaProps {
  /** id of the text box, so its label and errors can point to it. */
  id: string
  name: string
  code: string
  /** Asks for a new code (the "new code" button). */
  onRefresh: () => void
  value: string
  onChange: (value: string) => void
  error?: string
}

/**
 * The security check before the contact form's Send button: a code drawn as a slightly distorted picture, a button
 * for a new code (its arrow turns once per click), and a box to type it in. Each new picture fades into focus.
 *
 * It is checked in the browser only, which stops simple bots that fill in the page. Bots that post straight to the
 * backend are caught there instead: the form's ticket and hidden trap box, a limit per address and a look at the
 * message (see ContactForm and backend/src/controllers/enquiry.controller.ts).
 */
export function Captcha({ id, name, code, onRefresh, value, onChange, error }: CaptchaProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [turns, setTurns] = useState(0)

  useEffect(() => {
    if (canvasRef.current) drawCode(canvasRef.current, code)
  }, [code])

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-heading">
        Security check <span aria-hidden className="text-red-500">*</span>
      </label>
      <p className="text-xs text-body">Type the characters you see in the picture.</p>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <div className="overflow-hidden rounded-lg ring-1 ring-line">
          <motion.canvas
            key={code}
            ref={canvasRef}
            role="img"
            aria-label="Security code picture"
            initial={{ opacity: 0, filter: 'blur(4px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }}
            transition={{ duration: 0.45, ease: easeSmooth }}
            className="block h-12 w-40"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            setTurns((count) => count + 1)
            onRefresh()
          }}
          aria-label="Show a new code"
          title="Show a new code"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-line text-lg text-body transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <motion.span aria-hidden animate={{ rotate: turns * 360 }} transition={{ duration: 0.6, ease: easeSmooth }} className="flex">
            <FiRefreshCw />
          </motion.span>
        </button>
        <input
          id={id}
          name={name}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required
          maxLength={CAPTCHA_LENGTH}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="Enter code"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            'h-12 w-full min-w-0 rounded-lg border bg-surface/60 px-4 text-sm font-semibold tracking-[0.3em] text-heading uppercase transition-[border-color,background-color,box-shadow] duration-200 placeholder:font-normal placeholder:tracking-normal placeholder:text-body/70 placeholder:normal-case focus:bg-white focus:ring-4 focus:outline-none sm:w-44',
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10'
              : 'border-line hover:border-primary/40 focus:border-primary focus:ring-primary/10',
          )}
        />
      </div>

      {error && (
        <motion.p
          id={`${id}-error`}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
        >
          <FiAlertCircle aria-hidden className="shrink-0" />
          {error}
        </motion.p>
      )}
    </div>
  )
}

const WIDTH = 160
const HEIGHT = 48

/** Draws the code in the site's colours, each character tilted and shifted a little, over faint dots and curves. */
function drawCode(canvas: HTMLCanvasElement, code: string) {
  const context = canvas.getContext('2d')
  if (!context) return

  const ratio = window.devicePixelRatio || 1
  canvas.width = WIDTH * ratio
  canvas.height = HEIGHT * ratio
  context.setTransform(ratio, 0, 0, ratio, 0, 0)

  const styles = getComputedStyle(canvas)
  const colour = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback
  const colours = [colour('--color-heading', '#14286b'), colour('--color-primary', '#2f57ef'), colour('--color-secondary', '#b966e7')]
  const random = (min: number, max: number) => min + Math.random() * (max - min)
  const pick = () => colours[Math.floor(Math.random() * colours.length)]

  const background = context.createLinearGradient(0, 0, WIDTH, HEIGHT)
  background.addColorStop(0, '#f1f4fd')
  background.addColorStop(1, '#f7f1fd')
  context.fillStyle = background
  context.fillRect(0, 0, WIDTH, HEIGHT)

  context.globalAlpha = 0.25
  for (let dot = 0; dot < 40; dot += 1) {
    context.fillStyle = pick()
    context.beginPath()
    context.arc(random(0, WIDTH), random(0, HEIGHT), random(0.6, 1.6), 0, Math.PI * 2)
    context.fill()
  }

  const curve = (alpha: number, width: number) => {
    context.globalAlpha = alpha
    context.strokeStyle = pick()
    context.lineWidth = width
    context.beginPath()
    context.moveTo(0, random(10, HEIGHT - 10))
    context.bezierCurveTo(random(30, 70), random(0, HEIGHT), random(90, 130), random(0, HEIGHT), WIDTH, random(10, HEIGHT - 10))
    context.stroke()
  }
  for (let line = 0; line < 3; line += 1) curve(0.3, random(1, 1.8))

  context.globalAlpha = 1
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  const step = (WIDTH - 24) / code.length
  Array.from(code).forEach((character, index) => {
    context.save()
    context.translate(12 + step * (index + 0.5), HEIGHT / 2 + random(-4, 4))
    context.rotate(random(-0.35, 0.35))
    context.font = `${index % 2 ? 600 : 700} ${Math.round(random(22, 27))}px Poppins, ui-sans-serif, sans-serif`
    context.fillStyle = colours[index % colours.length]
    context.fillText(character, 0, 0)
    context.restore()
  })

  // One faint line across the characters.
  curve(0.4, 1.2)
}
