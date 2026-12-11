import { useEffect, useRef, useState } from 'react'
import type { IconType } from 'react-icons'
import { AnimatePresence, motion } from 'motion/react'
import { FiCheck } from 'react-icons/fi'
import {
  MdOutlineBed,
  MdOutlineDirectionsBus,
  MdOutlineLocalLibrary,
  MdOutlineRestaurant,
  MdOutlineScience,
  MdOutlineSportsVolleyball,
} from 'react-icons/md'
import { ArrowLink, BlurFade, Container, SectionHeading } from '@/components/ui'
import { cn, easeSmooth } from '@/lib'
import type { CampusFacility, FacilityIconName } from '@/types/admissions'

const facilityIcons: Record<FacilityIconName, IconType> = {
  library: MdOutlineLocalLibrary,
  sports: MdOutlineSportsVolleyball,
  transport: MdOutlineDirectionsBus,
  hostel: MdOutlineBed,
  labs: MdOutlineScience,
  cafeteria: MdOutlineRestaurant,
}

interface CampusFacilitiesProps {
  facilities: CampusFacility[]
  description: string
}

/**
 * The facilities (library, sports, transport, hostels, labs, cafeteria), told one after another as the page scrolls.
 * On large screens a photo stays pinned on the left and fades to the facility in the middle of the window, while the
 * others step back a little. On phones and tablets each facility simply has its photo above its text.
 */
export function CampusFacilities({ facilities, description }: CampusFacilitiesProps) {
  const [activeId, setActiveId] = useState(facilities[0]?.id)
  const listRef = useRef<HTMLOListElement>(null)

  // The facility crossing the middle of the window is the current one.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target instanceof HTMLElement ? entry.target.dataset.id : undefined
          if (entry.isIntersecting && id) setActiveId(id)
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    listRef.current?.querySelectorAll('[data-id]').forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  const active = facilities.find((facility) => facility.id === activeId) ?? facilities[0]
  if (!active) return null
  const ActiveIcon = facilityIcons[active.icon]

  return (
    <section id="facilities" className="scroll-mt-20 bg-surface py-16 lg:py-24">
      <Container>
        <SectionHeading intro={{ title: 'Facilities for Every Student', highlight: 'Facilities', description }} />

        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          {/* The pinned photo (large screens). */}
          <div className="hidden lg:block">
            <div className="sticky top-28">
              <div className="relative aspect-4/5 max-h-[calc(100vh-9rem)] w-full overflow-hidden rounded-4xl bg-white shadow-2xl">
                <AnimatePresence initial={false}>
                  <motion.img
                    key={active.id}
                    src={active.image.url}
                    alt={active.image.alt}
                    loading="lazy"
                    decoding="async"
                    initial={{ opacity: 0, scale: 1.08 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8, ease: easeSmooth }}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </AnimatePresence>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={active.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    transition={{ duration: 0.4 }}
                    className="absolute bottom-5 left-5 flex items-center gap-2 rounded-lg bg-heading/40 px-3.5 py-2 font-medium text-white"
                  >
                    <ActiveIcon aria-hidden className="text-lg" />
                    {active.title}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>
          </div>

          <ol ref={listRef}>
            {facilities.map((facility) => {
              const Icon = facilityIcons[facility.icon]
              const isActive = facility.id === active.id
              return (
                <li
                  key={facility.id}
                  data-id={facility.id}
                  className={cn(
                    'border-b border-heading/10 py-10 transition-opacity duration-500 first:pt-0 last:border-0 lg:flex lg:min-h-[60vh] lg:flex-col lg:justify-center lg:first:pt-10',
                    !isActive && 'lg:opacity-35',
                  )}
                >
                  <BlurFade>
                    <img
                      src={facility.image.url}
                      alt={facility.image.alt}
                      loading="lazy"
                      className="mb-7 aspect-video w-full rounded-2xl object-cover shadow-lg lg:hidden"
                    />
                    <span
                      aria-hidden
                      className={cn(
                        'grid h-14 w-14 place-items-center rounded-2xl text-2xl transition-colors duration-500',
                        isActive ? 'bg-linear-to-br from-primary to-secondary text-white shadow-lg shadow-primary/30' : 'bg-white text-primary shadow-sm',
                      )}
                    >
                      <Icon />
                    </span>
                    <h3 className="mt-5 text-2xl sm:text-3xl">{facility.title}</h3>
                    <p className="mt-3 text-lg">{facility.description}</p>
                    <ul className="mt-5 space-y-2.5">
                      {facility.points.map((point) => (
                        <li key={point} className="flex gap-3">
                          <span aria-hidden className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/10 text-xs text-primary">
                            <FiCheck />
                          </span>
                          {point}
                        </li>
                      ))}
                    </ul>
                    {facility.link && (
                      <ArrowLink href={facility.link.href} className="mt-6">
                        {facility.link.label}
                      </ArrowLink>
                    )}
                  </BlurFade>
                </li>
              )
            })}
          </ol>
        </div>
      </Container>
    </section>
  )
}
