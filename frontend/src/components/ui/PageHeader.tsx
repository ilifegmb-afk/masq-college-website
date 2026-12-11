import { motion } from 'motion/react'
import { FiChevronRight } from 'react-icons/fi'
import { usePrefersReducedMotion, useSplashGone } from '@/hooks'
import { easeSmooth } from '@/lib'
import { AppLink } from './AppLink'
import { BlurFade } from './BlurFade'
import { Container } from './Container'
import { TextReveal } from './TextReveal'

/** Sample photo used when a page does not pass its own. Replace with a real campus photo. */
const DEFAULT_IMAGE = '/images/hero/campus.webp'

interface PageHeaderProps {
  /** The page's menu name, e.g. "About Us". */
  title: string
  /** Breadcrumb steps between "Home" and the current page, e.g. ['Academics', 'Departments']. */
  trail: string[]
  /** Last breadcrumb: the current page, e.g. "Commerce". */
  current: string
  /** Background photo, darkened on the left behind the text. Defaults to a sample campus photo. */
  imageUrl?: string
}

/**
 * Compact banner at the top of inner pages: breadcrumb and title over a photo that is darkened on the left behind the
 * text and clear on the right.
 * As the page opens, the photo settles from a slight zoom, the title's words rise into place and the breadcrumb fades in.
 */
export function PageHeader({ title, trail, current, imageUrl = DEFAULT_IMAGE }: PageHeaderProps) {
  const splashGone = useSplashGone()
  const reducedMotion = usePrefersReducedMotion()

  return (
    <section className="relative isolate overflow-hidden bg-heading">
      <motion.img
        src={imageUrl}
        alt=""
        // A whole `transform` string, so the browser runs the zoom on the graphics card while the page is still busy
        // opening; MotionConfig's reduced-motion setting does not cover it, hence the check.
        initial={{ transform: reducedMotion ? 'scale(1)' : 'scale(1.1)' }}
        animate={splashGone ? { transform: 'scale(1)' } : undefined}
        transition={{ duration: 1.2, ease: easeSmooth }}
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      {/* Dark on the left behind the text, fading out towards the right so the rest of the photo shows clearly. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-r from-heading/85 via-heading/45 via-40% to-transparent to-75%"
      />

      <Container className="py-[42px] lg:py-[50px]">
        <BlurFade inView={false}>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-white/75 sm:text-sm">
              <li>
                <AppLink href="/" className="transition-colors hover:text-white">
                  Home
                </AppLink>
              </li>
              {trail.map((step) => (
                <li key={step} className="flex items-center gap-1.5">
                  <FiChevronRight aria-hidden />
                  {step}
                </li>
              ))}
              <li className="flex items-center gap-1.5">
                <FiChevronRight aria-hidden />
                <span aria-current="page" className="font-semibold text-[color-mix(in_oklab,var(--color-primary)_55%,white)]">
                  {current}
                </span>
              </li>
            </ol>
          </nav>
        </BlurFade>

        <h1 className="mt-2 text-xl text-white sm:text-2xl">
          <TextReveal text={title} inView={false} delay={0.1} />
        </h1>
      </Container>
    </section>
  )
}
