import { Fragment } from 'react'
import type { ReactNode } from 'react'
import { cn } from '@/lib'

export interface TableColumn {
  label: string
  /** Numbers (fees, seats) read best right-aligned. */
  align?: 'left' | 'right'
}

export interface TableRow {
  id: string
  /** One cell per column, in the same order as the columns. */
  cells: ReactNode[]
}

interface TableProps {
  columns: TableColumn[]
  rows: TableRow[]
  /** Optional last row in bold, e.g. totals. One cell per column. */
  footer?: ReactNode[]
}

/**
 * The width the table needs before its columns fit side by side: more columns need more room. Written out in full so
 * Tailwind finds the class names.
 */
function breakpointFor(columnCount: number) {
  if (columnCount <= 3) return { table: '@lg:block', list: '@lg:hidden' } // 32rem
  if (columnCount === 4) return { table: '@xl:block', list: '@xl:hidden' } // 36rem
  return { table: '@2xl:block', list: '@2xl:hidden' } // 42rem
}

/**
 * A simple bordered table. Where it is too narrow for its columns, each row is shown instead as a short list of
 * "label  value" lines, one row under the other, so nothing scrolls sideways or gets squashed. It measures its own
 * width (@container), not the screen's, so it also switches beside a side menu that leaves the content narrow.
 */
export function Table({ columns, rows, footer }: TableProps) {
  const breakpoint = breakpointFor(columns.length)
  const isRight = (index: number) => columns[index]?.align === 'right'

  return (
    <div className="@container">
      <div className={cn('hidden overflow-x-auto rounded-2xl border border-line', breakpoint.table)}>
        <table className="w-full text-left text-sm">
          <thead className="bg-[#525a77] text-white">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.label}
                  scope="col"
                  className={cn('px-4 py-3.5 font-semibold', column.align === 'right' && 'whitespace-nowrap text-right')}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.id} className="transition-colors hover:bg-surface/60">
                {row.cells.map((cell, index) => (
                  <td
                    key={columns[index]?.label ?? index}
                    className={cn(
                      'px-4 py-3',
                      index === 0 && 'font-medium text-heading',
                      isRight(index) && 'whitespace-nowrap text-right tabular-nums',
                    )}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          {footer && (
            <tfoot className="border-t border-line bg-surface font-semibold text-heading">
              <tr>
                {footer.map((cell, index) => (
                  <td
                    key={columns[index]?.label ?? index}
                    className={cn('px-4 py-3', isRight(index) && 'whitespace-nowrap text-right tabular-nums')}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {/* Narrow: every row is a block of label / value lines. The labels share one column, so the values line up. */}
      <ul className={cn('divide-y divide-line overflow-hidden rounded-2xl border border-line text-sm', breakpoint.list)}>
        {rows.map((row) => (
          <li key={row.id} className="px-4 py-3.5">
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-5 gap-y-1.5">
              {row.cells.map((cell, index) => (
                <Fragment key={columns[index]?.label ?? index}>
                  <dt className="text-xs text-body">{columns[index]?.label}</dt>
                  <dd className={cn('text-heading', index === 0 && 'font-semibold', isRight(index) && 'tabular-nums')}>
                    {cell}
                  </dd>
                </Fragment>
              ))}
            </dl>
          </li>
        ))}
        {footer && (
          <li className="bg-surface px-4 py-3.5 font-semibold text-heading">
            <p>{footer[0]}</p>
            <dl className="mt-1.5 grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-5 gap-y-1.5">
              {footer.slice(1).map((cell, offset) => {
                const index = offset + 1
                return (
                  <Fragment key={columns[index]?.label ?? index}>
                    <dt className="text-xs font-normal text-body">{columns[index]?.label}</dt>
                    <dd className={cn(isRight(index) && 'tabular-nums')}>{cell}</dd>
                  </Fragment>
                )
              })}
            </dl>
          </li>
        )}
      </ul>
    </div>
  )
}
