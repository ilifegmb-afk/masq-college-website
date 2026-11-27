import { motion } from 'motion/react'
import { FiChevronRight } from 'react-icons/fi'
import { useSplashGone } from '@/hooks'
import { easeSmooth } from '@/lib'
import { AppLink } from './AppLink'
import { BlurFade } from './BlurFade'
import { Container } from './Container'
import { TextReveal } from './TextReveal'

/** Sample photo used when a page does not pass its own. Replace with a real campus photo. */
const DEFAULT_IMAGE = '/images/hero/campus.webp'

/**
 * A soft dark shadow around the white text. It keeps the words readable over a light photo without laying
 * any colour over the photo itself.
 */
const textShadow = '[text-shadow:0_1px_3px_rgb(0_0_0/0.55),0_2px_14px_rgb(0_0_0/0.45)]'

interface PageHeaderProps {
  title: string
  /** Breadcrumb steps between "Home" and the current page, e.g. ['Academics', 'Departments']. */
  trail: string[]
  /** Last breadcrumb: the current page, e.g. "Commerce". */
  current: string
  subtitle?: string
  /** Background photo, shown as it is (nothing laid over it). Defaults to a sample campus photo. */
  imageUrl?: string
}

/**
 * Compact banner at the top of inner pages: breadcrumb, title and an optional line below it, over a photo.
 * As the page opens, the photo settles from a slight zoom, the title's words rise into place and the rest fades in.
 */
export function PageHeader({ title, trail, current, subtitle, imageUrl = DEFAULT_IMAGE }: PageHeaderProps) {
  const splashGone = useSplashGone()

  return (
    <section className="relative isolate overflow-hidden bg-heading">
      <motion.img
        src={imageUrl}
        alt=""
        initial={{ scale: 1.1 }}
        animate={splashGone ? { scale: 1 } : undefined}
        transition={{ duration: 1.6, ease: easeSmooth }}
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />

      <Container className={`py-8 lg:py-10 ${textShadow}`}>
        <BlurFade inView={false}>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-white/90 sm:text-sm">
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
                <span aria-current="page" className="text-white">
                  {current}
                </span>
              </li>
            </ol>
          </nav>
        </BlurFade>

        {/* The title sits on a translucent navy panel only as wide as the words, with a brand-gradient bar on its left
            edge, so it stands out on any photo without covering the whole banner. */}
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={splashGone ? { opacity: 1, x: 0 } : undefined}
          transition={{ duration: 0.6, ease: easeSmooth }}
          className="relative mt-3 w-fit max-w-3xl overflow-hidden rounded-lg bg-heading/65 py-2 pr-5 pl-6 shadow-lg shadow-heading/30"
        >
          <span aria-hidden className="absolute inset-y-0 left-0 w-1.5 bg-linear-to-b from-primary to-secondary" />
          <h1 className="text-2xl text-white sm:text-3xl">
            <TextReveal text={title} inView={false} delay={0.1} />
          </h1>
        </motion.div>
        {subtitle && (
          <BlurFade inView={false} delay={0.2}>
            <p className="mt-1.5 text-sm font-medium text-white">{subtitle}</p>
          </BlurFade>
        )}
      </Container>
    </section>
  )
}
