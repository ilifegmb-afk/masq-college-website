import { useState } from 'react'
import { FiDownload, FiLoader } from 'react-icons/fi'
import { Button } from '@/components/ui'
import { useSite } from '@/context/site-context'
import { useFormatters } from '@/hooks'
import { cn } from '@/lib'
import type { AcademicCalendar } from '@/types/calendar'

interface CalendarDownloadProps {
  calendar: AcademicCalendar
  /** Every month of the year, as yyyy-mm. */
  months: string[]
  /** The month open on the page. */
  month: string
  /** Where the label and buttons line up from tablets up: at the right (under the calendar) or the left (in a panel). */
  align?: 'start' | 'end'
}

/** Loads the PDF maker (and its library) only when it is needed: on the first download, or just before it. */
const loadPdf = () => import('./calendarPdf')

/**
 * Two buttons that save the calendar as an A4 PDF with the college's letterhead: the open month (one page), or the
 * whole academic year (a page a month). The PDF maker loads when the pointer or focus reaches the buttons, so the
 * click itself is quick.
 */
export function CalendarDownload({ calendar, months, month, align = 'end' }: CalendarDownloadProps) {
  const { institute } = useSite()
  const { dateAs } = useFormatters()
  const [busy, setBusy] = useState<'month' | 'year'>()
  const [failed, setFailed] = useState(false)
  const monthName = dateAs(month, { month: 'long', year: 'numeric' })

  const download = async (which: 'month' | 'year') => {
    setBusy(which)
    setFailed(false)
    try {
      const { downloadCalendarPdf } = await loadPdf()
      await downloadCalendarPdf({ calendar, institute, months: which === 'month' ? [month] : months })
    } catch {
      setFailed(true)
    } finally {
      setBusy(undefined)
    }
  }

  const icon = (which: 'month' | 'year') =>
    busy === which ? <FiLoader aria-hidden className="animate-spin" /> : <FiDownload aria-hidden />

  // The label over the two buttons: side by side from tablets up, one under the other (full width) on phones.
  return (
    <div className={cn('flex flex-col gap-2', align === 'end' && 'sm:items-end')}>
      <p className="text-sm font-semibold text-heading">Download as PDF (A4)</p>
      <div
        className={cn('grid grid-cols-1 gap-2 sm:flex sm:flex-wrap', align === 'end' && 'sm:justify-end')}
        onPointerEnter={() => void loadPdf()}
        onFocus={() => void loadPdf()}
      >
        <Button
          variant="outline"
          size="sm"
          disabled={busy !== undefined}
          onClick={() => void download('month')}
          aria-label={`Download ${monthName} as a PDF`}
          className="disabled:pointer-events-none disabled:opacity-60"
        >
          {icon('month')}
          {monthName}
        </Button>
        <Button
          size="sm"
          disabled={busy !== undefined}
          onClick={() => void download('year')}
          aria-label={`Download the full academic year ${calendar.year} as a PDF, ${months.length} pages`}
          className="disabled:pointer-events-none disabled:opacity-60"
        >
          {icon('year')}
          Full year ({months.length} pages)
        </Button>
      </div>
      <p role="status" className="text-xs text-body empty:hidden">
        {busy && 'Preparing the PDF…'}
        {failed && 'We could not prepare the PDF. Please try again.'}
      </p>
    </div>
  )
}
