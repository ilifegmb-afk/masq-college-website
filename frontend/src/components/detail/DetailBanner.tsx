import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import type { IconType } from 'react-icons'
import { BlurFade, TextReveal } from '@/components/ui'
import { usePrefersReducedMotion, useSplashGone } from '@/hooks'
import { easeSmooth } from '@/lib'

/** One short fact shown as a chip under the banner's title, e.g. the time or the venue. */
export interface DetailFact {
  icon: IconType
  text: string
}

interface DetailBannerProps {
  /** The photo behind the banner. */
  backdrop: string
  /** The small line above the title, e.g. "Workshop · Department of Commerce". */
  kicker: string
  title: string
  facts: DetailFact[]
  /** The row under the chips: something on the left (e.g. the date) and a button on the right. */
  footer?: ReactNode
  /** A framed picture on the right, from tablet width. */
  picture?: string
}

/**
 * The banner at the top of a single item's page (an event, an alumni chapter): a photo under the same violet gradient
 * as the department banner (dept-banner-overlay), with a small line above the title, the title, short facts as chips,
 * a row for the date or a contact with a button, and a framed picture on the right. As the page opens, the photo
 * settles from a slight zoom and the text rises into place.
 */
export function DetailBanner({ backdrop, kicker, title, facts, footer, picture }: DetailBannerProps) {
  const splashGone = useSplashGone()
  const reducedMotion = usePrefersReducedMotion()

  return (
    <section className="relative isolate overflow-hidden rounded-2xl bg-heading shadow-[0_30px_60px_-28px_rgb(30_14_80/0.6)]">
      <motion.img
        src={backdrop}
        alt=""
        // A whole `transform` string, so the browser runs the zoom on the graphics card while the page is still busy
        // opening; MotionConfig's reduced-motion setting does not cover it, hence the check.
        initial={{ transform: reducedMotion ? 'scale(1)' : 'scale(1.1)' }}
        animate={splashGone ? { transform: 'scale(1)' } : undefined}
        transition={{ duration: 1.2, ease: easeSmooth }}
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <div aria-hidden className="dept-banner-overlay absolute inset-0 -z-10" />

      <div className="flex min-h-72 items-end justify-between gap-10 px-6 py-8 sm:px-10 lg:min-h-80 lg:px-14">
        <div className="max-w-2xl min-w-0 text-white">
          <h1>
            <BlurFade inView={false}>
              <span className="block text-xs font-semibold tracking-wider text-violet-100 uppercase sm:text-sm">{kicker}</span>
            </BlurFade>
            <span className="mt-1.5 block text-2xl leading-tight font-bold tracking-tight text-balance text-white sm:text-3xl">
              <TextReveal text={title} inView={false} delay={0.1} />
            </span>
          </h1>

          <BlurFade inView={false} delay={0.25}>
            <ul className="mt-4 flex flex-wrap gap-2">
              {facts.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs text-white/90 ring-1 ring-white/20 sm:text-sm">
                  <Icon aria-hidden className="shrink-0 text-violet-100" />
                  {text}
                </li>
              ))}
            </ul>

            {footer && <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">{footer}</div>}
          </BlurFade>
        </div>

        {picture && (
          <BlurFade inView={false} delay={0.3} className="hidden shrink-0 md:block">
            <div className="w-56 overflow-hidden rounded-2xl border-4 border-white/90 shadow-[0_24px_48px_-16px_rgb(0_0_0/0.6)] md:rotate-2 lg:w-64">
              <img src={picture} alt="" className="aspect-4/3 w-full object-cover" />
            </div>
          </BlurFade>
        )}
      </div>
    </section>
  )
}
