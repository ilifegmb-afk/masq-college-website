import { useParams, useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { BlurFade, PageHeader, Section } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { CategorySwitch, DegreeTabs, DepartmentIndex, DepartmentProgrammes } from '@/features/programmes'
import type { CategoryOption } from '@/features/programmes'
import { useCoursesByDegree, useDocumentTitle } from '@/hooks'
import { easeSmooth } from '@/lib'
import { NotFoundPage } from './NotFoundPage'

const BASE_PATH = '/academics/programmes'

/**
 * /academics/programmes/:degree?category=...
 * Lists the departments that offer courses at the chosen degree (UG, PG or Ph.D.), optionally only Aided or only
 * Self-Finance departments. The degrees are large tabs across the page and the category a switch beside the count;
 * below, a sticky index of the departments (large screens) beside each department's courses.
 */
export function ProgrammesPage() {
  const { degree: degreeId } = useParams()
  const [searchParams] = useSearchParams()
  const { institute, degrees, departmentCategories } = useSite()

  // No degree in the address means the first one (UG). An unknown ?category= shows every category.
  const degree = degreeId ? degrees.find((item) => item.id === degreeId) : degrees[0]
  const category = departmentCategories.find((item) => item.id === searchParams.get('category'))

  const { data, error, loading } = useCoursesByDegree(degree?.id ?? 'ug')
  useDocumentTitle(degree ? `${degree.name} Programmes | ${institute.name}` : undefined)

  if (!degree) return <NotFoundPage />

  const departments = (data ?? []).filter((item) => !category || item.department.category === category.id)
  const courseCount = departments.reduce((total, item) => total + item.courses.length, 0)
  const categoryName = (id: string) => departmentCategories.find((item) => item.id === id)?.name

  const categoryQuery = category ? `?category=${category.id}` : ''
  const categoryOptions: CategoryOption[] = [
    { id: 'all', label: 'All', to: `${BASE_PATH}/${degree.id}`, active: !category },
    ...departmentCategories.map((item) => ({
      id: item.id,
      label: item.name,
      to: `${BASE_PATH}/${degree.id}?category=${item.id}`,
      active: item.id === category?.id,
    })),
  ]

  return (
    <>
      <PageHeader
        title={degree.name}
        trail={['Academics', 'Programmes']}
        current={degree.name}
        imageUrl="/images/gallery/g2.jpg"
      />

      <Section>
        <BlurFade inView={false}>
          <DegreeTabs degrees={degrees} activeId={degree.id} hrefOf={(item) => `${BASE_PATH}/${item.id}${categoryQuery}`} />

          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p aria-live="polite" className="text-sm">
              {data && (
                <>
                  <span className="font-semibold text-heading">{courseCount}</span> course{courseCount === 1 ? '' : 's'} in{' '}
                  <span className="font-semibold text-heading">{departments.length}</span> department
                  {departments.length === 1 ? '' : 's'}
                  {category && <> · {category.name}</>}
                </>
              )}
            </p>
            <CategorySwitch options={categoryOptions} />
          </div>
        </BlurFade>

        <div className="mt-12">
          {loading && !data && <p>Loading...</p>}
          {error && <p>We could not load the programmes. Please try again.</p>}

          {/* The list fades and rises in again whenever the degree or category changes. */}
          <AnimatePresence mode="wait" initial={false}>
            {data && (
              <motion.div
                key={`${degree.id}-${category?.id ?? 'all'}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: easeSmooth } }}
                exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }}
              >
                {departments.length === 0 ? (
                  <p className="border-y border-line py-12 text-center">No departments match this selection.</p>
                ) : (
                  <div className="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
                    <aside className="hidden lg:block">
                      <div className="sticky top-28">
                        <DepartmentIndex items={departments} />
                      </div>
                    </aside>

                    <div className="space-y-16">
                      {departments.map((item, index) => (
                        <BlurFade key={item.department.id} delay={index < 2 ? index * 0.08 : 0}>
                          <DepartmentProgrammes
                            department={item.department}
                            courses={item.courses}
                            categoryName={categoryName(item.department.category)}
                          />
                        </BlurFade>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Section>
    </>
  )
}
