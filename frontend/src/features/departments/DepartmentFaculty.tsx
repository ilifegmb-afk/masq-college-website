import { useState } from "react";
import { FiSearch, FiX } from "react-icons/fi";
import { FacultyProfileCard } from "@/components/cards";
import { BlurFade, PanelHeading } from "@/components/ui";
import type { DepartmentDetail } from "@/types/academics";
import { EmptyPanel } from "./EmptyPanel";
import { HodCard } from "./HodCard";

/** All staff of the department: the head on a highlighted row of their own, then the others as compact cards. */
export function DepartmentFaculty({
  department,
}: {
  department: DepartmentDetail;
}) {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const matches = (member: (typeof department.faculty)[number]) =>
    !term ||
    [
      member.name,
      member.designation,
      member.qualification,
      member.specialization,
      ...(member.subjects ?? []),
    ].some((text) => text?.toLowerCase().includes(term));
  const head = department.faculty.find((member) => member.isHead);
  const shownHead = head && matches(head) ? head : undefined;
  const others = department.faculty.filter(
    (member) => member !== head && matches(member),
  );

  return (
    <div>
      <PanelHeading
        title="Faculty"
        description={`Meet the teachers of the ${department.title}.`}
        action={
          department.faculty.length > 0 ? (
            <div className="relative w-full sm:w-72 sm:shrink-0">
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name or subject"
                aria-label="Search faculty by name or subject"
                className="peer h-11 w-full rounded-full border border-line bg-white pr-4 pl-11 text-sm text-heading transition-colors placeholder:text-body/70 focus:border-primary focus:outline-none"
              />
              <FiSearch
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-body transition-colors peer-focus:text-primary"
              />
            </div>
          ) : undefined
        }
      />

      {shownHead && (
        <BlurFade className="mb-5">
          <HodCard member={shownHead} />
        </BlurFade>
      )}

      {department.faculty.length === 0 ? (
        <EmptyPanel>Faculty details will be added soon.</EmptyPanel>
      ) : !shownHead && others.length === 0 ? (
        <div className="rounded-2xl bg-surface px-6 py-12 text-center">
          <p>No teachers match “{query.trim()}”.</p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            <FiX aria-hidden />
            Clear search
          </button>
        </div>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2">
          {others.map((member, index) => (
            <li key={member.id}>
              <BlurFade delay={(index % 2) * 0.06} className="h-full">
                <FacultyProfileCard
                  member={member}
                  detailsHref={`/faculty/${member.id}`}
                />
              </BlurFade>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
