import { motion } from 'motion/react'
import type { IconType } from 'react-icons'
import { FiArrowRight, FiAward, FiCalendar } from 'react-icons/fi'
import { Avatar, BlurFade, ButtonLink, TextReveal } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { useSplashGone } from '@/hooks'
import { easeSmooth } from '@/lib'
import type { DepartmentDetail } from '@/types/academics'

/**
 * The banner at the top of a department page: the department's photo under a deep violet wash (dept-banner-overlay
 * in index.css) that thins out to the right so the photo shows clearly there, with faint dashed sprigs in the corners.
 * On it: the title in two parts ("PG & Research Department of" small, "COMMERCE" large) and the founding year and
 * category as glassy chips; along the bottom, the head of the department with their photo in a white ring,
 * and an admission button. On desktop the title lines up with the head's name.
 * As the page opens, the photo settles from a slight zoom and the text rises into place.
 */
export function DepartmentBanner({ department }: { department: DepartmentDetail }) {
  const { departmentCategories } = useSite()
  const splashGone = useSplashGone()
  const head = department.faculty.find((member) => member.isHead)
  const category = departmentCategories.find((item) => item.id === department.category)?.name
  // "PG & Research Department of Commerce" -> "PG & Research Department of" above a large "Commerce".
  const prefix = department.title.endsWith(department.name)
    ? department.title.slice(0, -department.name.length).trim()
    : 'Department of'

  const facts: { icon: IconType; text: string }[] = [
    { icon: FiCalendar, text: `Since ${department.established}` },
    ...(category ? [{ icon: FiAward, text: category }] : []),
  ]

  return (
    <section className="relative isolate overflow-hidden rounded-2xl bg-[rgb(30_14_80)] shadow-[0_30px_60px_-28px_rgb(30_14_80/0.7)]">
      <motion.img
        src={department.imageUrl}
        alt=""
        initial={{ scale: 1.1 }}
        animate={splashGone ? { scale: 1 } : undefined}
        transition={{ duration: 1.6, ease: easeSmooth }}
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <div aria-hidden className="dept-banner-overlay absolute inset-0 -z-10" />
      <Sprig className="absolute top-3 -left-2 hidden h-44 text-white/20 sm:block" />
      <Sprig className="absolute top-3 right-3 hidden h-44 -scale-x-100 text-white/20 md:block" />

      <div className="flex min-h-80 flex-col justify-between gap-9 px-6 py-9 sm:px-10 lg:min-h-96 lg:px-14 lg:py-11">
        {/* lg:pl: the width of the head's photo and the gap after it, so the title starts above their name. */}
        <div className={head ? 'lg:pl-[8.5rem]' : undefined}>
          <h1 className="text-white">
            <BlurFade inView={false}>
              <span className="block text-sm font-semibold tracking-wider text-violet-200 uppercase sm:text-base">{prefix}</span>
            </BlurFade>
            <span className="mt-1.5 block text-4xl leading-none font-extrabold tracking-tight uppercase drop-shadow-sm sm:text-5xl lg:text-6xl">
              <TextReveal text={department.name} inView={false} delay={0.1} />
            </span>
          </h1>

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
        </div>

        <BlurFade inView={false} delay={0.35}>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
            {head ? (
              <div className="flex items-center gap-5">
                <span className="rounded-full shadow-xl ring-4 ring-white">
                  <Avatar name={head.name} photoUrl={head.photoUrl} size="xl" />
                </span>
                <div>
                  <p className="text-lg font-bold text-white sm:text-xl">{head.name}</p>
                  <p className="mt-0.5 text-sm text-white/75">Head of the Department</p>
                </div>
              </div>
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

/** A dashed outline of a leafy sprig, as decoration in the banner's corners. */
function Sprig({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 220"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeDasharray="4 5"
      strokeLinecap="round"
      aria-hidden
      className={className}
    >
      <path d="M62 218C56 160 70 100 58 4" />
      {[30, 75, 120, 165].map((y, index) =>
        index % 2 === 0 ? (
          <path key={y} d={`M60 ${y + 30}C30 ${y + 20} 18 ${y - 5} 22 ${y - 20}C42 ${y - 12} 58 ${y + 5} 60 ${y + 30}`} />
        ) : (
          <path key={y} d={`M62 ${y + 30}C92 ${y + 20} 104 ${y - 5} 100 ${y - 20}C80 ${y - 12} 64 ${y + 5} 62 ${y + 30}`} />
        ),
      )}
    </svg>
  )
}
