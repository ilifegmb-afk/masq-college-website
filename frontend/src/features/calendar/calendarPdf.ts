import { jsPDF } from 'jspdf'
import { formatDateAs } from '@/lib'
import { getInstituteLogo } from '@/services/instituteService'
import type { AcademicCalendar, CalendarEntry } from '@/types/calendar'
import type { Institute } from '@/types/institute'
import { addDays, daysOf, endOf, entriesByDate, entriesOfMonth, isSunday, weekdayOf } from './dates'
import { entryTone, type EntryTone } from './entryTone'

/*
 * The academic calendar as an A4 portrait PDF, one month to a page:
 *   - the college's letterhead: the logo on the left, the name, accreditation and place centred (as in the site's
 *     header), over a rule in the college's colours;
 *   - the month's name, with "Academic Calendar 2026 – 2027" on the right;
 *   - the month as a calendar grid, each day with its entries written out (light green holidays, gold special days);
 *   - the month's entries as a list with their dates and descriptions, so nothing cut short in a day's box is lost;
 *   - the calendar's note and the page number at the foot.
 * It is drawn as text and lines, not a picture of the screen, so it prints sharp and its text can be searched.
 * This file (and the PDF library) loads only when someone downloads, not with the page.
 *
 * Sizes are in millimetres, font sizes in points.
 */

const PAGE = { width: 210, height: 297 }
const MARGIN = 12
const CONTENT = PAGE.width - 2 * MARGIN
/** One point, in millimetres. */
const PT = 0.3528

// The site's theme colours (src/index.css), with grid lines a little darker so they show on paper.
const PRIMARY = '#2f57ef'
const SECONDARY = '#b966e7'
const INK = '#14286b'
const BODY = '#6b7385'
const LINE = '#d6d3e6'
const HEAD_FILL = '#eef2fe'
const OUTSIDE_FILL = '#fafafc'
const SUNDAY_INK = '#94a3b8'
const SUNDAY_FILL = '#f8fafc'
const HOLIDAY_INK = '#047857'
const HOLIDAY_FILL = '#ecfdf5'
const HOLIDAY_EDGE = '#6ee7b7'
const SPECIAL_INK = '#b45309'
const STAR = '#f59e0b'

/** Each kind of entry: the thin bar beside it and its text colour (as on the site). */
const TONES: Record<EntryTone, { bar: string; text: string }> = {
  event: { bar: PRIMARY, text: INK },
  holiday: { bar: '#10b981', text: '#065f46' },
  special: { bar: '#fbbf24', text: '#78350f' },
}

const LOGO = 24
const LOGO_GAP = 5
/** Weekday names row of the grid. */
const HEAD = 7
/** The day rows of the grid: as tall as the page allows, within these limits. */
const MIN_ROW = 17
const MAX_ROW = 30
/** The legend under the grid, with the space around it. */
const LEGEND = 9
/** The list of the month's entries: its columns, header row and the padding of each row. */
const DATE_WIDTH = 30
const TYPE_WIDTH = 24
const TITLE_X = MARGIN + 3 + DATE_WIDTH
const TITLE_WIDTH = CONTENT - 3 - DATE_WIDTH - TYPE_WIDTH
const TABLE_GAP = 4
const TABLE_HEAD = 6
const ROW_PAD = 2
const MORE_LINE = 6
const EMPTY_LIST = 10

interface Picture {
  data: string
  width: number
  height: number
}

interface ListRow {
  entry: CalendarEntry
  when: [string, string]
  titleLines: string[]
  descriptionLines: string[]
  height: number
}

interface DownloadOptions {
  calendar: AcademicCalendar
  institute: Institute
  /** The months to print, one page each, as yyyy-mm: one month, or the whole year. */
  months: string[]
}

/** Builds the PDF of the given months and saves it to the visitor's device. */
export async function downloadCalendarPdf({ calendar, institute, months }: DownloadOptions): Promise<void> {
  const logo = await loadLogo(institute)
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true })
  const year = calendar.year.replace('-', ' – ')
  const monthName = (month: string) => formatDateAs(month, institute.locale, { month: 'long', year: 'numeric' })

  doc.setProperties({
    title: `${institute.name}: Academic Calendar ${year}${months.length === 1 ? `, ${monthName(months[0])}` : ''}`,
    author: institute.name,
    subject: `Academic Calendar ${year}`,
  })

  months.forEach((month, index) => {
    if (index > 0) doc.addPage()
    drawPage(doc, { calendar, institute, logo, month, monthName: monthName(month), year, page: index + 1, pages: months.length })
  })

  const name = slug(institute.shortName || institute.name)
  doc.save(`${name}-academic-calendar-${months.length === 1 ? slug(monthName(months[0])) : calendar.year}.pdf`)
}

interface PageInput {
  calendar: AcademicCalendar
  institute: Institute
  logo?: Picture
  month: string
  monthName: string
  year: string
  page: number
  pages: number
}

function drawPage(doc: jsPDF, { calendar, institute, logo, month, monthName, year, page, pages }: PageInput) {
  const locale = institute.locale
  const days = daysOf(month)
  const lead = weekdayOf(days[0])
  const weeks = Math.ceil((lead + days.length) / 7)
  const monthEntries = entriesOfMonth(calendar.entries, month)

  const titleTop = drawLetterhead(doc, institute, logo) + 6
  const gridTop = drawTitle(doc, monthName, year, titleTop) + 4
  const footerTop = PAGE.height - MARGIN - 4

  // The list is measured first; the grid's rows share out the height left over.
  const space = footerTop - 4 - gridTop - HEAD - LEGEND
  const list = planList(doc, monthEntries, locale, weeks, space)
  const gridBottom = drawGrid(doc, {
    month,
    lead,
    weeks,
    byDate: entriesByDate(monthEntries, month),
    top: gridTop,
    rowHeight: list.rowHeight,
    locale,
  })

  drawLegend(doc, gridBottom + 3)
  drawList(doc, list.rows, list.hidden, gridBottom + LEGEND)
  drawFooter(doc, calendar.note, page, pages, footerTop)
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* Letterhead and title                                                                                               */
/* ------------------------------------------------------------------------------------------------------------------ */

/** Draws the letterhead and returns where it ends. */
function drawLetterhead(doc: jsPDF, institute: Institute, logo: Picture | undefined): number {
  const nameColor = institute.colors?.primary || PRIMARY
  const detailColor = institute.colors?.secondary || SECONDARY
  // The text is centred on the page, clear of the logo on the left and of the same width kept free on the right.
  const reserve = logo ? LOGO + LOGO_GAP : 0
  const textWidth = CONTENT - 2 * reserve
  const centre = PAGE.width / 2

  const { size: nameSize, lines: nameLines } = fitName(doc, institute.name.toUpperCase(), textWidth)

  // e.g. 'Accredited with "A" Grade by NAAC | Affiliated to ... University', then "(Autonomous) City, State - PIN".
  const detailSize = 8
  doc.setFontSize(detailSize)
  const accreditationLines = (institute.accreditation ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .flatMap((line) => doc.splitTextToSize(line, textWidth) as string[])
  const { city, state, postalCode } = institute.address
  const place = `${institute.status ? `(${institute.status}) ` : ''}${city}${state ? ', ' : ''}${[state, postalCode]
    .filter(Boolean)
    .join(' - ')}`

  const nameLine = lineHeight(nameSize, 1.1)
  const detailLine = lineHeight(detailSize, 1.35)
  const detailLines = [...accreditationLines, place]
  const textHeight = nameLines.length * nameLine + 1.2 + detailLines.length * detailLine
  const blockHeight = Math.max(logo ? LOGO : 0, textHeight)
  const top = MARGIN

  if (logo) {
    // Fitted inside the logo's square, whatever its shape, and centred beside the text.
    const scale = Math.min(LOGO / logo.width, LOGO / logo.height)
    const width = logo.width * scale
    const height = logo.height * scale
    doc.addImage(logo.data, 'PNG', MARGIN + (LOGO - width) / 2, top + (blockHeight - height) / 2, width, height, 'college-logo')
  }

  let y = top + (blockHeight - textHeight) / 2
  setFont(doc, nameSize, 'bold', nameColor)
  doc.text(nameLines, centre, y, { align: 'center', baseline: 'top', lineHeightFactor: 1.1 })
  y += nameLines.length * nameLine + 1.2

  setFont(doc, detailSize, 'bold', detailColor)
  doc.text(detailLines, centre, y, { align: 'center', baseline: 'top', lineHeightFactor: 1.35 })

  // A rule in the college's colours under the letterhead.
  const ruleY = top + blockHeight + 3.5
  doc.setDrawColor(nameColor)
  doc.setLineWidth(0.6)
  doc.line(MARGIN, ruleY, PAGE.width - MARGIN, ruleY)
  doc.setDrawColor(detailColor)
  doc.setLineWidth(0.2)
  doc.line(MARGIN, ruleY + 1.1, PAGE.width - MARGIN, ruleY + 1.1)
  return ruleY + 1.1
}

/**
 * The college's name at the largest size that reads well: one line from 18 pt down to 14 pt; a longer name takes two
 * lines of about equal width (as the site's header balances it), from 16 pt down to 12 pt; past that it wraps as it
 * must at 12 pt.
 */
function fitName(doc: jsPDF, name: string, width: number): { size: number; lines: string[] } {
  doc.setFont('helvetica', 'bold')
  for (let size = 18; size >= 14; size -= 0.5) {
    doc.setFontSize(size)
    if (doc.getTextWidth(name) <= width) return { size, lines: [name] }
  }

  const words = name.split(/\s+/)
  for (let size = 16; size >= 12; size -= 0.5) {
    doc.setFontSize(size)
    let best: { lines: string[]; widest: number } | undefined
    for (let split = 1; split < words.length; split++) {
      const lines = [words.slice(0, split).join(' '), words.slice(split).join(' ')]
      const widest = Math.max(...lines.map((line) => doc.getTextWidth(line)))
      if (!best || widest < best.widest) best = { lines, widest }
    }
    if (best && best.widest <= width) return { size, lines: best.lines }
  }

  doc.setFontSize(12)
  return { size: 12, lines: doc.splitTextToSize(name, width) as string[] }
}

/** The month's name on the left, "ACADEMIC CALENDAR" over the year on the right. Returns where it ends. */
function drawTitle(doc: jsPDF, monthName: string, year: string, top: number): number {
  setFont(doc, 20, 'bold', INK)
  doc.text(monthName, MARGIN, top, { baseline: 'top' })

  const label = 'ACADEMIC CALENDAR'
  const spacing = 0.4
  setFont(doc, 7, 'bold', BODY)
  const labelWidth = doc.getTextWidth(label) + spacing * (label.length - 1)
  doc.text(label, PAGE.width - MARGIN - labelWidth, top + 0.4, { baseline: 'top', charSpace: spacing })

  setFont(doc, 12, 'bold', PRIMARY)
  doc.text(year, PAGE.width - MARGIN, top + 3.6, { align: 'right', baseline: 'top' })
  return top + lineHeight(20, 1.1)
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* The month's grid                                                                                                   */
/* ------------------------------------------------------------------------------------------------------------------ */

interface GridInput {
  month: string
  /** Days before the 1st in its first week (the 1st's weekday, Sunday = 0). */
  lead: number
  weeks: number
  byDate: Map<string, CalendarEntry[]>
  top: number
  rowHeight: number
  locale: string
}

/** Draws the weekday names and the days, and returns where the grid ends. */
function drawGrid(doc: jsPDF, { month, lead, weeks, byDate, top, rowHeight, locale }: GridInput): number {
  const column = CONTENT / 7
  const first = addDays(`${month}-01`, -lead)
  const body = top + HEAD
  const bottom = body + weeks * rowHeight

  doc.setFillColor(HEAD_FILL)
  doc.rect(MARGIN, top, CONTENT, HEAD, 'F')
  for (let day = 0; day < 7; day++) {
    setFont(doc, 7, 'bold', day === 0 ? SUNDAY_INK : INK)
    const name = formatDateAs(addDays(first, day), locale, { weekday: 'short' }).toUpperCase()
    doc.text(name, MARGIN + (day + 0.5) * column, top + HEAD / 2, { align: 'center', baseline: 'middle' })
  }

  const cells = Array.from({ length: weeks * 7 }, (_, index) => ({
    date: addDays(first, index),
    x: MARGIN + (index % 7) * column,
    y: body + Math.floor(index / 7) * rowHeight,
  }))

  // First the tints, then the lines over them, then the text.
  for (const { date, x, y } of cells) {
    const holiday = byDate.get(date)?.some((entry) => entry.holiday)
    const fill = !date.startsWith(month) ? OUTSIDE_FILL : holiday ? HOLIDAY_FILL : isSunday(date) ? SUNDAY_FILL : undefined
    if (!fill) continue
    doc.setFillColor(fill)
    doc.rect(x, y, column, rowHeight, 'F')
  }

  doc.setDrawColor(LINE)
  doc.setLineWidth(0.2)
  doc.rect(MARGIN, top, CONTENT, bottom - top, 'S')
  for (let week = 0; week < weeks; week++) doc.line(MARGIN, body + week * rowHeight, MARGIN + CONTENT, body + week * rowHeight)
  for (let day = 1; day < 7; day++) doc.line(MARGIN + day * column, body, MARGIN + day * column, bottom)

  for (const { date, x, y } of cells) {
    if (date.startsWith(month)) drawDay(doc, date, byDate.get(date) ?? [], x, y, column, rowHeight)
  }
  return bottom
}

/** One day: the date at the top left ("HOLIDAY" at the right on holidays), then its entries written out. */
function drawDay(doc: jsPDF, date: string, entries: CalendarEntry[], x: number, y: number, width: number, height: number) {
  const holiday = entries.some((entry) => entry.holiday)
  setFont(doc, 10, 'bold', holiday ? HOLIDAY_INK : isSunday(date) ? SUNDAY_INK : INK)
  doc.text(String(Number(date.slice(8))), x + 2, y + 1.8, { baseline: 'top' })
  if (holiday) {
    setFont(doc, 5, 'bold', HOLIDAY_INK)
    doc.text('HOLIDAY', x + width - 1.8, y + 2.5, { align: 'right', baseline: 'top' })
  }

  const size = 6.6
  const line = lineHeight(size, 1.2)
  const gap = 0.9
  const textX = x + 3.4
  const textWidth = width - 3.4 - 1.6
  let top = y + 7.6
  const bottom = y + height - 1.2

  setFont(doc, size)
  // Up to three lines each; a special day keeps room for its star after the title.
  const blocks = entries.map((entry) => ({
    entry,
    lines: (doc.splitTextToSize(entry.title, textWidth - (entry.special ? 2.4 : 0)) as string[]).slice(0, 3),
  }))
  const needed = blocks.reduce((sum, block) => sum + block.lines.length * line + gap, 0)
  // When not everything fits, the last line says how many more there are.
  const limit = needed <= bottom - top + gap ? bottom : bottom - line

  for (const [index, { entry, lines }] of blocks.entries()) {
    const room = Math.floor((limit - top) / line)
    if (room < 1) {
      setFont(doc, 6, 'bold', BODY)
      doc.text(`+${blocks.length - index} more`, textX, top, { baseline: 'top' })
      return
    }
    const shown = lines.length > room ? [...lines.slice(0, room - 1), shorten(lines[room - 1])] : lines
    const tone = TONES[entryTone(entry)]

    doc.setFillColor(tone.bar)
    doc.rect(x + 2, top + 0.15, 0.55, shown.length * line - 0.3, 'F')
    setFont(doc, size, 'normal', tone.text)
    doc.text(shown, textX, top, { baseline: 'top', lineHeightFactor: 1.2 })
    if (entry.special) {
      const last = shown.length - 1
      drawStar(doc, textX + doc.getTextWidth(shown[last]) + 1.3, top + last * line + size * PT * 0.45, 0.95)
    }
    top += shown.length * line + gap
  }
}

/** The legend under the grid: what the colours mean. */
function drawLegend(doc: jsPDF, y: number) {
  const middle = y + 1.6
  let x = MARGIN
  const item = (draw: (left: number) => void, label: string) => {
    draw(x)
    setFont(doc, 7, 'normal', BODY)
    doc.text(label, x + 4.4, middle, { baseline: 'middle' })
    x += 4.4 + doc.getTextWidth(label) + 6
  }

  item((left) => {
    doc.setFillColor(HOLIDAY_FILL)
    doc.setDrawColor(HOLIDAY_EDGE)
    doc.setLineWidth(0.25)
    doc.rect(left, middle - 1.5, 3, 3, 'FD')
  }, 'Holiday')
  item((left) => drawStar(doc, left + 1.5, middle, 1.6), 'Special day')
  item((left) => {
    doc.setFillColor(PRIMARY)
    doc.rect(left + 1.2, middle - 1.5, 0.6, 3, 'F')
  }, 'Event')
  item((left) => {
    doc.setFillColor(SUNDAY_FILL)
    doc.setDrawColor(LINE)
    doc.setLineWidth(0.25)
    doc.rect(left, middle - 1.5, 3, 3, 'FD')
  }, 'Sunday')
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* The month's list                                                                                                   */
/* ------------------------------------------------------------------------------------------------------------------ */

/**
 * Fits the list under the grid: with the descriptions if the grid keeps rows of at least MIN_ROW, otherwise without
 * them, and if even that is too long, the last entries are left out ("+ N more"). The grid's rows take the rest.
 */
function planList(doc: jsPDF, entries: CalendarEntry[], locale: string, weeks: number, space: number) {
  const listHeight = (rows: ListRow[], hidden: number) =>
    (rows.length === 0 && hidden === 0 ? EMPTY_LIST : TABLE_GAP + TABLE_HEAD + rows.reduce((sum, row) => sum + row.height, 0)) +
    (hidden > 0 ? MORE_LINE : 0)
  const fits = (rows: ListRow[], hidden: number) => weeks * MIN_ROW + listHeight(rows, hidden) <= space

  let rows = entries.map((entry) => measureRow(doc, entry, locale, true))
  if (!fits(rows, 0)) rows = entries.map((entry) => measureRow(doc, entry, locale, false))
  let hidden = 0
  while (rows.length > 0 && !fits(rows, hidden)) {
    rows = rows.slice(0, -1)
    hidden += 1
  }

  const rowHeight = Math.min(MAX_ROW, Math.max(MIN_ROW, (space - listHeight(rows, hidden)) / weeks))
  return { rows, hidden, rowHeight }
}

function measureRow(doc: jsPDF, entry: CalendarEntry, locale: string, withDescription: boolean): ListRow {
  setFont(doc, 8.5, 'bold')
  const titleLines = doc.splitTextToSize(entry.title, TITLE_WIDTH) as string[]
  setFont(doc, 7.5)
  const descriptionLines =
    withDescription && entry.description ? (doc.splitTextToSize(entry.description, TITLE_WIDTH) as string[]) : []

  const textHeight =
    titleLines.length * lineHeight(8.5) + (descriptionLines.length > 0 ? 0.6 + descriptionLines.length * lineHeight(7.5, 1.3) : 0)
  const dateHeight = lineHeight(8) + lineHeight(7)
  return { entry, when: whenOf(entry, locale), titleLines, descriptionLines, height: 2 * ROW_PAD + Math.max(textHeight, dateHeight) }
}

/** e.g. ["15 Dec", "Tuesday"], ["14 – 19 Dec", "Mon – Sat"] or ["24 Dec – 1 Jan", "Thu – Fri"]. */
function whenOf(entry: CalendarEntry, locale: string): [string, string] {
  const start = entry.startDate
  const end = endOf(entry)
  const dayMonth = (date: string) => formatDateAs(date, locale, { day: 'numeric', month: 'short' })
  if (start === end) return [dayMonth(start), formatDateAs(start, locale, { weekday: 'long' })]

  const weekday = (date: string) => formatDateAs(date, locale, { weekday: 'short' })
  const from = start.slice(0, 7) === end.slice(0, 7) ? formatDateAs(start, locale, { day: 'numeric' }) : dayMonth(start)
  return [`${from} – ${dayMonth(end)}`, `${weekday(start)} – ${weekday(end)}`]
}

function drawList(doc: jsPDF, rows: ListRow[], hidden: number, top: number) {
  if (rows.length === 0 && hidden === 0) {
    setFont(doc, 8, 'normal', BODY)
    doc.text('Nothing on the calendar this month.', MARGIN, top + 4, { baseline: 'top' })
    return
  }

  let y = top + TABLE_GAP
  doc.setFillColor(HEAD_FILL)
  doc.rect(MARGIN, y, CONTENT, TABLE_HEAD, 'F')
  setFont(doc, 6.5, 'bold', INK)
  doc.text('DATE', MARGIN + 3, y + TABLE_HEAD / 2, { baseline: 'middle', charSpace: 0.3 })
  doc.text('EVENTS AND HOLIDAYS', TITLE_X, y + TABLE_HEAD / 2, { baseline: 'middle', charSpace: 0.3 })
  y += TABLE_HEAD

  for (const row of rows) {
    const { entry } = row
    const tone = TONES[entryTone(entry)]
    const textTop = y + ROW_PAD

    doc.setFillColor(tone.bar)
    doc.rect(MARGIN, y + 1.2, 0.7, row.height - 2.4, 'F')

    setFont(doc, 8, 'bold', INK)
    doc.text(row.when[0], MARGIN + 3, textTop, { baseline: 'top' })
    setFont(doc, 7, 'normal', BODY)
    doc.text(row.when[1], MARGIN + 3, textTop + lineHeight(8), { baseline: 'top' })

    setFont(doc, 8.5, 'bold', tone.text)
    doc.text(row.titleLines, TITLE_X, textTop, { baseline: 'top', lineHeightFactor: 1.25 })
    if (row.descriptionLines.length > 0) {
      setFont(doc, 7.5, 'normal', BODY)
      doc.text(row.descriptionLines, TITLE_X, textTop + row.titleLines.length * lineHeight(8.5) + 0.6, {
        baseline: 'top',
        lineHeightFactor: 1.3,
      })
    }

    // The kind of day, at the right: "Holiday" and/or "Special day" (with its star).
    let typeY = textTop
    const right = PAGE.width - MARGIN - 2
    if (entry.special) {
      setFont(doc, 7, 'bold', SPECIAL_INK)
      doc.text('Special day', right, typeY, { align: 'right', baseline: 'top' })
      drawStar(doc, right - doc.getTextWidth('Special day') - 1.8, typeY + 7 * PT * 0.45, 1.1)
      typeY += lineHeight(7, 1.4)
    }
    if (entry.holiday) {
      setFont(doc, 7, 'bold', HOLIDAY_INK)
      doc.text('Holiday', right, typeY, { align: 'right', baseline: 'top' })
    }

    y += row.height
    doc.setDrawColor(LINE)
    doc.setLineWidth(0.15)
    doc.line(MARGIN, y, PAGE.width - MARGIN, y)
  }

  if (hidden > 0) {
    setFont(doc, 7.5, 'italic', BODY)
    doc.text(`+ ${hidden} more this month: see the academic calendar on the college website.`, MARGIN + 3, y + 2, {
      baseline: 'top',
    })
  }
}

/** A thin rule, the calendar's note on the left and the page number on the right (when there is more than one). */
function drawFooter(doc: jsPDF, note: string | undefined, page: number, pages: number, top: number) {
  doc.setDrawColor(LINE)
  doc.setLineWidth(0.2)
  doc.line(MARGIN, top, PAGE.width - MARGIN, top)
  setFont(doc, 7, 'normal', BODY)
  if (note) doc.text(note, MARGIN, top + 2, { baseline: 'top', maxWidth: CONTENT - 30 })
  if (pages > 1) doc.text(`Page ${page} of ${pages}`, PAGE.width - MARGIN, top + 2, { align: 'right', baseline: 'top' })
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* Helpers                                                                                                            */
/* ------------------------------------------------------------------------------------------------------------------ */

function setFont(doc: jsPDF, size: number, weight: 'normal' | 'bold' | 'italic' = 'normal', color = INK) {
  doc.setFont('helvetica', weight)
  doc.setFontSize(size)
  doc.setTextColor(color)
}

/** The height of one line of text, in millimetres. */
const lineHeight = (size: number, factor = 1.25) => size * PT * factor

/** A filled five-pointed star centred on (cx, cy). The PDF's built-in fonts have no star character. */
function drawStar(doc: jsPDF, cx: number, cy: number, radius: number) {
  const points = Array.from({ length: 10 }, (_, index) => {
    const reach = index % 2 === 0 ? radius : radius * 0.45
    const angle = -Math.PI / 2 + (index * Math.PI) / 5
    return [cx + reach * Math.cos(angle), cy + reach * Math.sin(angle)]
  })
  const steps = points.slice(1).map(([x, y], index) => [x - points[index][0], y - points[index][1]])
  doc.setFillColor(STAR)
  doc.lines(steps, points[0][0], points[0][1], [1, 1], 'F', true)
}

/** A line cut short: its last word gives way to "…" (a single word just gets the "…"). */
const shorten = (line: string) => `${line.replace(/\s+\S*$/, '')}…`

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/**
 * The college's logo as a PNG for the PDF. It is read through the website's backend first (the admin server that
 * holds it lets no other site's scripts read it), then straight from its address (which works for a logo on this
 * site, or locally), and last the site's own logo file (public/logo.png, also the backend's logo when the admin has
 * none). Without any of them the letterhead is just the centred text.
 */
async function loadLogo(institute: Institute): Promise<Picture | undefined> {
  const read = async (url: string) => {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`${url} answered with status ${response.status}`)
    return response.blob()
  }
  const sources = [getInstituteLogo, () => read(institute.logoUrl), () => read('/logo.png')]
  for (const source of sources) {
    try {
      return await pictureOf(await source())
    } catch {
      // Try the next source.
    }
  }
  return undefined
}

/** Any image the browser can show (PNG, JPEG, WebP, SVG), redrawn as a PNG of at most 480 pixels a side. */
async function pictureOf(file: Blob): Promise<Picture> {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const naturalWidth = image.naturalWidth || 480
    const naturalHeight = image.naturalHeight || 480
    const scale = Math.min(1, 480 / Math.max(naturalWidth, naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(naturalWidth * scale)
    canvas.height = Math.round(naturalHeight * scale)
    const context = canvas.getContext('2d')
    if (!context) throw new Error('No canvas to redraw the logo on')
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return { data: canvas.toDataURL('image/png'), width: canvas.width, height: canvas.height }
  } finally {
    URL.revokeObjectURL(url)
  }
}
