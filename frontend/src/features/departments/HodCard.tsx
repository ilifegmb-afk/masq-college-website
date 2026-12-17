import { FiArrowUpRight, FiAward, FiBriefcase, FiMail, FiPlus } from "react-icons/fi";
import { AppLink, Portrait } from "@/components/ui";
import type { StaffMember } from "@/types/academics";

/**
 * The head of the department, set apart from the other teachers: a full-width card in a soft white-to-gray gradient
 * with a large portrait, a "Head of the Department" label, small detail chips, and buttons for the profile and email.
 */
export function HodCard({
  member,
  badge = "HOD",
  label = "Head of the Department",
}: {
  member: StaffMember;
  /** Short tag on the portrait. */
  badge?: string;
  /** Line above the name. */
  label?: string;
}) {
  return (
    // On hover, as on the faculty card (CardFrame), the border darkens, the shadow deepens and the photo zooms in a
    // little, here in grey rather than brand blue.
    <article className="group relative flex flex-col gap-6 overflow-hidden rounded-3xl border border-gray-200/80 bg-linear-to-br from-white via-gray-50 to-gray-200/80 p-5 shadow-[0_1px_2px_rgb(15_23_42/0.06),0_24px_48px_-28px_rgb(15_23_42/0.35)] transition-[border-color,box-shadow] duration-500 ease-smooth hover:border-gray-400/70 hover:shadow-[0_1px_2px_rgb(15_23_42/0.06),0_32px_60px_-28px_rgb(15_23_42/0.5)] sm:flex-row sm:items-center sm:gap-8 sm:p-7">
      {/* Soft light, rings, a dotted texture and a few small shapes, all behind the content. */}
      <span aria-hidden className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-white blur-2xl" />
      <span aria-hidden className="pointer-events-none absolute -top-14 -right-14 size-56 rounded-full border border-gray-300/70" />
      <span aria-hidden className="pointer-events-none absolute -top-6 -right-6 size-40 rounded-full border border-gray-300/60" />
      <span aria-hidden className="pointer-events-none absolute -bottom-20 -left-16 size-52 rounded-full bg-gray-300/30" />
      <span
        aria-hidden
        className="pointer-events-none absolute right-0 bottom-0 h-32 w-48 opacity-40 [background-image:radial-gradient(rgb(100_116_139/0.35)_1px,transparent_1px)] [background-size:14px_14px] [mask-image:linear-gradient(to_top_left,black,transparent)]"
      />
      <span aria-hidden className="pointer-events-none absolute top-6 right-1/3 hidden size-3 rotate-45 rounded-[3px] border-2 border-primary/40 sm:block" />
      <span aria-hidden className="pointer-events-none absolute right-10 bottom-8 hidden size-2.5 rounded-full bg-primary/50 sm:block" />
      <span aria-hidden className="pointer-events-none absolute top-1/2 right-6 hidden h-10 w-1 rounded-full bg-linear-to-b from-primary/60 to-transparent sm:block" />
      <FiPlus aria-hidden className="pointer-events-none absolute top-5 right-24 hidden text-lg text-gray-400 sm:block" />
      <FiPlus aria-hidden className="pointer-events-none absolute bottom-6 left-1/2 hidden text-base text-gray-400/80 sm:block" />

      <div className="relative w-40 shrink-0 sm:w-44">
        <div className="aspect-4/5 overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-gray-200 transition-shadow duration-500 ease-smooth group-hover:ring-gray-300">
          <Portrait
            name={member.name}
            photoUrl={member.photoUrl}
            className="transition-transform duration-500 ease-smooth motion-safe:group-hover:scale-105"
          />
        </div>
        <span className="absolute -bottom-2 left-3 rounded-full bg-[#525a77] px-3 py-1 text-[0.65rem] font-bold tracking-[0.18em] text-white uppercase shadow-md">
          {badge}
        </span>
      </div>

      <div className="relative min-w-0 flex-1">
        <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-primary uppercase">
          <span aria-hidden className="h-px w-6 bg-primary" />
          {/* The Login button's gradient (Button "primary"), blue to violet, filling the letters. */}
          <span className="bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">{label}</span>
        </p>
        <h3 className="mt-3 text-2xl text-heading sm:text-3xl">{member.name}</h3>
        <p className="mt-1 text-base font-medium text-[#3e4663]">{member.designation}</p>
        <p className="mt-0.5 text-sm text-gray-600">{member.qualification}</p>

        {(member.specialization || member.experienceYears > 0) && (
          <ul className="mt-4 flex flex-wrap gap-2 text-sm text-gray-700">
            {member.specialization && (
              <li className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-white/80 px-3 py-1.5 backdrop-blur">
                <FiAward aria-hidden className="text-primary" />
                {member.specialization}
              </li>
            )}
            {member.experienceYears > 0 && (
              <li className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-white/80 px-3 py-1.5 backdrop-blur">
                <FiBriefcase aria-hidden className="text-primary" />
                {member.experienceYears} years experience
              </li>
            )}
          </ul>
        )}

        <div className="mt-5 flex flex-wrap gap-2.5 text-sm font-semibold">
          <AppLink
            href={`/faculty/${member.id}`}
            className="flex items-center gap-1.5 rounded-full bg-[#525a77] px-5 py-2.5 text-white transition-colors hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            View details
            <FiArrowUpRight aria-hidden className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </AppLink>
          <a
            href={`mailto:${member.email}`}
            className="flex items-center gap-1.5 rounded-full border border-gray-300 bg-white px-5 py-2.5 text-gray-800 transition-colors hover:border-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <FiMail aria-hidden />
            Email
          </a>
        </div>
      </div>
    </article>
  );
}
