import { FacultyCard, ResourceCard } from '@/components/cards'
import { ContentPanel, PanelHeading } from '@/components/ui'
import type { LibraryDetail } from '@/types/library'
import { HodCard } from '../departments/HodCard'
import { CatalogueTable } from './CatalogueTable'
import { JournalsTable } from './JournalsTable'

// One component per side button of the Library page.

interface ViewProps {
  library: LibraryDetail
}

export function GeneralView({ library }: ViewProps) {
  return (
    <ContentPanel
      title="General Details"
      description="Timings, membership, facilities and rules of the library."
      content={library.content.general}
    />
  )
}

export function FacultyView({ library }: ViewProps) {
  // The librarian on a highlighted card of their own, then the other staff.
  const librarian = library.staff.find((member) => member.isHead)
  const others = library.staff.filter((member) => member !== librarian)

  return (
    <div>
      <PanelHeading title="Faculty" description="The librarian and library staff who look after the collection and help readers." />
      {librarian && (
        <div className="mb-5">
          <HodCard member={librarian} badge="Librarian" label="Librarian" />
        </div>
      )}
      <ul className="grid gap-5 md:grid-cols-2">
        {others.map((member) => (
          <li key={member.id}>
            <FacultyCard member={member} detailsHref={`/faculty/${member.id}`} />
          </li>
        ))}
      </ul>
    </div>
  )
}

export function CatalogueView({ library }: ViewProps) {
  return (
    <ContentPanel title="Books Catalogue" content={library.content.catalogue}>
      <CatalogueTable holdings={library.holdings} />
    </ContentPanel>
  )
}

export function JournalsView({ library }: ViewProps) {
  return (
    <ContentPanel title="Journals" content={library.content.journals}>
      <JournalsTable journals={library.journals} />
    </ContentPanel>
  )
}

export function EResourcesView({ library }: ViewProps) {
  return (
    <ContentPanel title="E-Resources" content={library.content.eResources}>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {library.eResources.map((resource) => (
          <li key={resource.id}>
            <ResourceCard resource={resource} />
          </li>
        ))}
      </ul>
    </ContentPanel>
  )
}
