import { motion } from 'motion/react'
import { FiNavigation } from 'react-icons/fi'
import { ButtonLink, Section, SectionHeading } from '@/components/ui'
import { usePrefersReducedMotion } from '@/hooks'
import { easeCurtain, formatAddress } from '@/lib'
import type { ContactContent } from '@/types/contact'
import type { Address, Institute } from '@/types/institute'

interface ContactMapProps {
  institute: Institute
  map: ContactContent['map']
}

/**
 * The last section of the Contact Us page: a Google map of the campus, with a "Get directions" button that opens
 * Google Maps' route planner in a new tab. As it scrolls into view the map opens out from a smaller rounded window to
 * its full size. Nothing is laid over the map, so Google's own controls and credits stay clear.
 */
export function ContactMap({ institute, map }: ContactMapProps) {
  const reducedMotion = usePrefersReducedMotion()
  const query = encodeURIComponent(map.query ?? addressQuery(institute.address))

  return (
    <Section tone="muted">
      <SectionHeading
        intro={map.intro}
        controls={
          <ButtonLink
            href={`https://www.google.com/maps/dir/?api=1&destination=${query}`}
            target="_blank"
            rel="noopener noreferrer"
            size="sm"
          >
            <FiNavigation aria-hidden />
            Get directions
            <span className="sr-only">(opens in a new tab)</span>
          </ButtonLink>
        }
      />
      <motion.div
        initial={reducedMotion ? false : { clipPath: 'inset(7% 5% 7% 5% round 28px)', opacity: 0.4 }}
        whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 8px)', opacity: 1 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 1.1, ease: easeCurtain }}
        className="overflow-hidden rounded-lg bg-white shadow-xl ring-1 shadow-primary/10 ring-line"
      >
        <iframe
          title={`Map showing the location of ${institute.name}`}
          src={`https://maps.google.com/maps?q=${query}&z=15&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          className="block h-[360px] w-full border-0 sm:h-[460px]"
        />
      </motion.div>
    </Section>
  )
}

/**
 * The address to look up when the content does not name a place. The college's name is left out: while Google Maps
 * does not list the college, a name in the search sends the map somewhere else. Some addresses already hold the city,
 * state and PIN code in their first line; then that line is used alone, so they are not repeated.
 */
function addressQuery(address: Address): string {
  const { line1, line2, city } = address
  return city && line1.toLowerCase().includes(city.toLowerCase()) ? [line1, line2].filter(Boolean).join(', ') : formatAddress(address)
}
