import { motion } from 'motion/react'
import type { IconType } from 'react-icons'
import { FiArrowRight, FiAward, FiCalendar } from 'react-icons/fi'
import { BlurFade, ButtonLink, Sprig, TextReveal } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { usePrefersReducedMotion, useSplashGone } from '@/hooks'
import { easeSmooth } from '@/lib'
import type { DepartmentDetail } from '@/types/academics'

/**
 * The banner at the top of a department page: the department's photo under a deep violet wash (dept-banner-overlay
 * in index.css) that thins out to the right so the photo shows clearly there, with faint dashed sprigs in the corners.
 * On it: the title in two parts ("PG & Research Department of" small, "COMMERCE" large) and the founding year and
 * category as glassy chips, when known; along the bottom, the department's totals (programmes, faculty and seats, each
 * only when there is any) on a see-through dark panel, and an admission button.
 * As the page opens, the photo settles from a slight zoom and the text rises into place.
 */
export function DepartmentBanner({ department }: { department: DepartmentDetail }) {
  const { departmentCategories } = useSite()
  const splashGone = useSplashGone()
  const reducedMotion = usePrefersReducedMotion()
  const category = departmentCategories.find((item) => item.id === department.category)?.name
  // "PG & Research Department of Commerce" -> "PG & Research Department of" above a large "Commerce".
  const prefix = department.title.endsWith(department.name)
    ? department.title.slice(0, -department.name.length).trim()
    : 'Department of'

  const facts: { icon: IconType; text: string }[] = [
    ...(department.established ? [{ icon: FiCalendar, text: `Since ${department.established}` }] : []),
    ...(category ? [{ icon: FiAward, text: category }] : []),
  ]

  // Each programme in the admin is one course of the department, so they are counted once. Seats are optional there.
  const totals = [
    { label: 'Programmes', value: department.courses.length },
    { label: 'Faculty', value: department.faculty.length },
    { label: 'Seats', value: department.courses.reduce((sum, course) => sum + (course.intake ?? 0), 0) },
  ].filter((total) => total.value > 0)

  return (
    <section className="relative isolate overflow-hidden rounded-2xl bg-[rgb(30_14_80)] shadow-[0_30px_60px_-28px_rgb(30_14_80/0.7)]">
      {department.imageUrl && (
        <motion.img
          src={department.imageUrl}
          alt=""
          // A whole `transform` string, so the browser runs the zoom on the graphics card while the page is still
          // busy opening; MotionConfig's reduced-motion setting does not cover it, hence the check.
          initial={{ transform: reducedMotion ? 'scale(1)' : 'scale(1.1)' }}
          animate={splashGone ? { transform: 'scale(1)' } : undefined}
          transition={{ duration: 1.2, ease: easeSmooth }}
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
      )}
      <div aria-hidden className="dept-banner-overlay absolute inset-0 -z-10" />
      <Sprig className="absolute top-3 -left-2 hidden h-44 text-white/20 sm:block" />
      <Sprig className="absolute top-3 right-3 hidden h-44 -scale-x-100 text-white/20 md:block" />

      <div className="flex min-h-72 flex-col justify-between gap-8 px-6 py-8 sm:px-10 lg:min-h-80 lg:px-14 lg:py-11">
        <div>
          <h1 className="text-white">
            <BlurFade inView={false}>
              <span className="block text-xs font-semibold tracking-wider text-violet-200 uppercase sm:text-sm">{prefix}</span>
            </BlurFade>
            <span className="mt-1.5 block text-2xl leading-tight font-extrabold tracking-tight uppercase drop-shadow-sm sm:text-3xl lg:text-4xl">
              <TextReveal text={department.name} inView={false} delay={0.1} />
            </span>
          </h1>

          {facts.length > 0 && (
            <BlurFade inView={false} delay={0.25}>
              <ul className="mt-6 flex flex-wrap gap-2">
                {facts.map(({ icon: Icon, text }) => (
                  <li
                    key={text}
                    className="flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm text-white/90 ring-1 ring-white/20 backdrop-blur-sm"
                  >
                    <Icon aria-hidden className="text-violet-200" />
                    {text}
                  </li>
                ))}
              </ul>
            </BlurFade>
          )}
        </div>

        <BlurFade inView={false} delay={0.35}>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
            {totals.length > 0 ? (
              <dl className="flex flex-wrap gap-x-8 gap-y-3 rounded-xl bg-black/30 px-6 py-3.5 backdrop-blur-sm">
                {totals.map(({ label, value }) => (
                  <div key={label} className="flex flex-col-reverse">
                    <dt className="text-xs text-white/75">{label}</dt>
                    <dd className="text-xl font-bold text-white sm:text-2xl">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <span />
            )}
            <ButtonLink href="/admissions" size="sm" className="sm:px-6 sm:py-3">
              Apply for Admission
              <FiArrowRight aria-hidden />
            </ButtonLink>
          </div>
        </BlurFade>
      </div>
    </section>
  )
}
