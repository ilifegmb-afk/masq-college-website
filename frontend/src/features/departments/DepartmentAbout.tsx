import { FiCheckCircle, FiEye, FiTarget } from 'react-icons/fi'
import { PanelHeading, RichText } from '@/components/ui'
import type { DepartmentDetail } from '@/types/academics'
import { EmptyPanel } from './EmptyPanel'

/**
 * Department introduction (the text written in the admin's editor), then the vision and mission when the department
 * has them.
 */
export function DepartmentAbout({ department }: { department: DepartmentDetail }) {
  const { about, descriptionHtml, vision, mission } = department
  const hasMission = Boolean(mission?.length)

  return (
    <div>
      <PanelHeading title="About the Department" />

      {descriptionHtml ? (
        <RichText html={descriptionHtml} />
      ) : about?.length ? (
        <div className="space-y-4">
          {about.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      ) : (
        <EmptyPanel>Details about the department will be added soon.</EmptyPanel>
      )}

      {(vision || hasMission) && (
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {vision && (
            <div className="rounded-2xl border border-line bg-surface p-6">
              <h3 className="flex items-center gap-2 text-lg">
                <FiEye aria-hidden className="text-primary" />
                Vision
              </h3>
              <p className="mt-3">{vision}</p>
            </div>
          )}

          {hasMission && (
            <div className="rounded-2xl border border-line bg-surface p-6">
              <h3 className="flex items-center gap-2 text-lg">
                <FiTarget aria-hidden className="text-primary" />
                Mission
              </h3>
              <ul className="mt-3 space-y-2">
                {mission?.map((point) => (
                  <li key={point} className="flex gap-2">
                    <FiCheckCircle aria-hidden className="mt-1 shrink-0 text-primary" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
