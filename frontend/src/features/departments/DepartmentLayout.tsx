import type { ReactNode } from 'react'
import { Container, SideNavLayout } from '@/components/ui'
import type { DepartmentDetail } from '@/types/academics'
import { DepartmentBanner } from './DepartmentBanner'
import { departmentSections } from './sections'

interface DepartmentLayoutProps {
  department: DepartmentDetail
  activeId: string
  /** The active section's content. */
  children: ReactNode
}

/**
 * The frame of every department page: a band in the brand gradient behind the top, the department banner half
 * over it, then the same side menu and content area as the other inner pages (SideNavLayout).
 */
export function DepartmentLayout({ department, activeId, children }: DepartmentLayoutProps) {
  return (
    <div className="relative isolate pt-10 pb-12 lg:pt-20 lg:pb-16">
      <div aria-hidden className="dept-band absolute inset-x-0 top-0 -z-10 h-56 lg:h-72" />

      <Container>
        <DepartmentBanner department={department} />

        <div className="mt-10 lg:mt-14">
          <SideNavLayout
            label="Department sections"
            basePath={`/academics/departments/${department.slug}`}
            items={departmentSections}
            activeId={activeId}
          >
            {children}
          </SideNavLayout>
        </div>
      </Container>
    </div>
  )
}
