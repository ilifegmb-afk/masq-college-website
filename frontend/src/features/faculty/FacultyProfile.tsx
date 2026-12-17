import type { ReactNode } from 'react'
import type { IconType } from 'react-icons'
import {
  FiArrowLeft,
  FiAward,
  FiBookOpen,
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiDownload,
  FiExternalLink,
  FiFileText,
  FiLayers,
  FiMail,
  FiPhone,
  FiSearch,
} from 'react-icons/fi'
import { AppLink, BlurFade, CardFrame, Portrait } from '@/components/ui'
import { toTelHref } from '@/lib'
import type { StaffProfile } from '@/types/academics'

/**
 * Everything about one teacher. On the left: the photo, designation,
 * qualification, department (or the library or placement cell), email, phone and CV buttons, and the key facts. On the right: an introduction, then
 * education as a timeline, subjects taught and research interests as chips, publications and achievements. Sections
 * without data are left out; without an "about" text, a sentence is made from the basic details.
 */
export function FacultyProfile({ member }: { member: StaffProfile }) {
  const { unit } = member
  const about = member.about?.length
    ? member.about
    : [
        `${member.name} is ${member.designation} in the ${unit.title}` +
          (member.specialization ? `, specialising in ${member.specialization}` : '') +
          (member.experienceYears > 0 ? `, with ${member.experienceYears} years of experience.` : '.'),
      ]

  const facts: { icon: IconType; label: string; value: ReactNode }[] = [
    ...(member.experienceYears > 0
      ? [{ icon: FiBriefcase, label: 'Experience', value: `${member.experienceYears} years` }]
      : []),
    ...(member.joinedYear ? [{ icon: FiCalendar, label: 'With the college since', value: String(member.joinedYear) }] : []),
    ...(member.specialization ? [{ icon: FiAward, label: 'Specialisation', value: member.specialization }] : []),
    {
      icon: FiLayers,
      label: unit.kind,
      value: (
        <AppLink href={unit.href} className="transition-colors hover:text-primary">
          {unit.name}
        </AppLink>
      ),
    },
  ]

  return (
    <div className="grid gap-10 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-14">
      <aside>
        <BlurFade>
          <div className="group relative isolate p-4">
            <CardFrame />
            {/* The photo keeps a passport photo's own size and shape (35 x 45 mm), centred on a soft panel, instead of
                being stretched to the column's width: the staff photos are passport photos, a few hundred pixels
                wide, and drawn larger than that they look blurred (on tablets the column is the full page width). */}
            <div className="grid place-items-center rounded-xl bg-surface py-6">
              <div className="aspect-7/9 w-44 overflow-hidden rounded-lg bg-white shadow-md ring-4 ring-white">
                <Portrait
                  name={member.name}
                  photoUrl={member.photoUrl}
                  className="transition-transform duration-700 ease-smooth motion-safe:group-hover:scale-105"
                />
              </div>
            </div>

            <div className="px-1 pt-4">
              <p className="text-lg leading-snug font-semibold text-heading">{member.name}</p>
              <p className="mt-0.5 text-sm font-medium text-[#3e4663]">{member.designation}</p>
              <p className="mt-0.5 text-sm">{member.qualification}</p>

              <div className="mt-4 grid gap-2">
                <a
                  href={`mailto:${member.email}`}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-linear-to-r from-primary to-secondary px-4 text-sm font-semibold text-white shadow-md shadow-primary/25 transition-opacity hover:opacity-90"
                >
                  <FiMail aria-hidden />
                  Send an email
                </a>
                {member.phone && (
                  <a
                    href={toTelHref(member.phone)}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line px-4 text-sm font-semibold text-heading transition-colors hover:border-primary hover:text-primary"
                  >
                    <FiPhone aria-hidden />
                    {member.phone}
                  </a>
                )}
                {member.resumeUrl && (
                  <a
                    href={member.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line px-4 text-sm font-semibold text-heading transition-colors hover:border-primary hover:text-primary"
                  >
                    <FiDownload aria-hidden />
                    View CV
                  </a>
                )}
              </div>
              <p className="mt-2 text-center text-xs break-all">{member.email}</p>

              <dl className="mt-5 space-y-3 border-t border-line pt-5">
                {facts.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-3">
                    <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-md bg-primary/8 text-primary">
                      <Icon className="text-sm" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-[0.65rem] font-semibold tracking-wider text-body/80 uppercase">{label}</dt>
                      <dd className="text-sm font-medium text-heading">{value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <AppLink
            href={unit.staffHref}
            className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-body transition-colors hover:text-primary"
          >
            <FiArrowLeft aria-hidden />
            {unit.staffLabel}
          </AppLink>
        </BlurFade>
      </aside>

      <div className="min-w-0">
        <BlurFade delay={0.08}>
          <p className="text-xs font-semibold tracking-[0.18em] text-secondary uppercase">Faculty profile</p>
          <h2 className="mt-2 text-2xl lg:text-3xl">{member.name}</h2>
          <p className="mt-1 text-base font-medium text-[#3e4663]">
            {member.designation}, {unit.title}
          </p>
          <div className="mt-5 space-y-4 leading-relaxed">
            {about.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </BlurFade>

        {member.education && member.education.length > 0 && (
          <ProfileSection title="Education" icon={FiBookOpen}>
            <ol className="relative space-y-5 border-l-2 border-line pl-6">
              {member.education.map((entry) => (
                <li key={`${entry.degree}-${entry.institution}`} className="relative">
                  <span
                    aria-hidden
                    className="absolute top-1.5 -left-[1.95rem] size-3 rounded-full bg-linear-to-br from-primary to-secondary ring-4 ring-white"
                  />
                  <p className="font-semibold text-heading">{entry.degree}</p>
                  {(entry.institution || entry.year) && (
                    <p className="text-sm">
                      {entry.institution}
                      {entry.year && (
                        <span className="text-body/80">
                          {entry.institution && ' · '}
                          {entry.year}
                        </span>
                      )}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </ProfileSection>
        )}

        {member.subjects && member.subjects.length > 0 && (
          <ProfileSection title="Subjects taught" icon={FiLayers}>
            <Chips items={member.subjects} />
          </ProfileSection>
        )}

        {member.researchInterests && member.researchInterests.length > 0 && (
          <ProfileSection title="Research interests" icon={FiSearch}>
            <Chips items={member.researchInterests} />
          </ProfileSection>
        )}

        {member.publications && member.publications.length > 0 && (
          <ProfileSection title="Publications" icon={FiFileText}>
            <ol className="divide-y divide-line">
              {member.publications.map((publication, index) => (
                <li key={publication.title} className="flex gap-4 py-3.5 first:pt-0 last:pb-0">
                  <span className="w-6 shrink-0 text-sm font-semibold text-primary">{String(index + 1).padStart(2, '0')}</span>
                  <div className="min-w-0">
                    <p className="font-medium text-heading">
                      {publication.url ? (
                        <a
                          href={publication.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-start gap-1.5 transition-colors hover:text-primary"
                        >
                          {publication.title}
                          <FiExternalLink aria-hidden className="mt-1 shrink-0 text-sm text-primary" />
                        </a>
                      ) : (
                        publication.title
                      )}
                    </p>
                    {(publication.venue || publication.year) && (
                      <p className="mt-0.5 text-sm">
                        {publication.venue && <span className="italic">{publication.venue}</span>}
                        {publication.venue && publication.year && ' · '}
                        {publication.year}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </ProfileSection>
        )}

        {member.achievements && member.achievements.length > 0 && (
          <ProfileSection title="Awards & achievements" icon={FiAward}>
            <ul className="space-y-2.5">
              {member.achievements.map((achievement) => (
                <li key={achievement} className="flex items-start gap-2.5">
                  <FiCheckCircle aria-hidden className="mt-1 shrink-0 text-secondary" />
                  {achievement}
                </li>
              ))}
            </ul>
          </ProfileSection>
        )}
      </div>
    </div>
  )
}

/** A part of the profile under a heading with a small icon tile, set off by a line above. */
function ProfileSection({ title, icon: Icon, children }: { title: string; icon: IconType; children: ReactNode }) {
  return (
    <BlurFade>
      <section className="mt-10 border-t border-line pt-8">
        <h3 className="mb-5 flex items-center gap-3 text-lg">
          <span aria-hidden className="grid size-9 place-items-center rounded-md bg-linear-to-br from-primary to-secondary text-white shadow-md shadow-primary/25">
            <Icon />
          </span>
          {title}
        </h3>
        {children}
      </section>
    </BlurFade>
  )
}

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item} className="rounded-full bg-primary/8 px-3.5 py-1.5 text-sm font-medium text-primary ring-1 ring-primary/15">
          {item}
        </li>
      ))}
    </ul>
  )
}
