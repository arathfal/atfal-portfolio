'use client'

import type { ReactNode } from 'react'
import {
  createColumnHelper,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'
import type { ColumnDef } from '@tanstack/react-table'

const features = tableFeatures({})

export type AppTableFeatures = typeof features

/**
 * Helper to create column with defined type on the features above
 *
 * const columnHelper = createTableColumnHelper<Person>()
 * const columns = columnHelper.columns([
 *   columnHelper.accessor('firstName', { header: 'First Name' }),
 * ])
 */
export const createTableColumnHelper = <TData extends object>() =>
  createColumnHelper<AppTableFeatures, TData>()

export type AppColumnDef<TData extends object> = ColumnDef<
  AppTableFeatures,
  TData,
  any
>

export interface DataTableProps<TData extends object> {
  /* Definition column, create with createTableColumnHelper */
  columns: Array<AppColumnDef<TData>>
  data: Array<TData>
  /** Unique ID each row. Default: row index */
  getRowId?: (row: TData, index: number) => string
  /** Key for devtools TanStack Table. Opsional. */
  tableKey?: string
  /** Debug log console activation.  */
  debug?: boolean
  /** Show <tfoot> (footer column). Default: false. */
  showFooter?: boolean
  /** Content when empty. */
  emptyMessage?: ReactNode
  /** Callback when row is clicked. */
  onRowClick?: (row: TData) => void
  className?: string
  tableClassName?: string
}

export function DataTable<TData extends object>({
  columns,
  data,
  getRowId,
  tableKey,
  debug = false,
  showFooter = false,
  emptyMessage = 'Tidak ada data.',
  onRowClick,
  className,
  tableClassName,
}: DataTableProps<TData>) {
  const table = useTable(
    {
      key: tableKey,
      debugTable: debug,
      features,
      columns,
      data,
      getRowId,
    },
    (state) => state,
  )

  const rows = table.getRowModel().rows
  const columnCount = table.getAllLeafColumns().length

  return (
    <div
      className={
        className ??
        'w-full overflow-x-auto border border-border-input rounded-lg'
      }
    >
      <table className={tableClassName ?? 'w-full text-left text-sm'}>
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr
              key={headerGroup.id}
              className="bg-header border-b border-border-input divide-x divide-border-input"
            >
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  colSpan={header.colSpan}
                  className="px-4 py-2 font-bold text-ink-secondary"
                >
                  {header.isPlaceholder ? null : (
                    <table.FlexRender header={header} />
                  )}
                </th>
              ))}
            </tr>
          ))}
        </thead>

        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columnCount} className="px-3 py-6 text-center">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr
                key={row.id}
                className={
                  onRowClick
                    ? 'cursor-pointer not-last:border-b hover:bg-black/5'
                    : 'border-b'
                }
                onClick={
                  onRowClick ? () => onRowClick(row.original) : undefined
                }
              >
                {row.getAllCells().map((cell) => (
                  <td key={cell.id} className="px-3 py-2">
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>

        {showFooter && (
          <tfoot>
            {table.getFooterGroups().map((footerGroup) => (
              <tr key={footerGroup.id}>
                {footerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    colSpan={header.colSpan}
                    className="px-3 py-2 font-medium"
                  >
                    {header.isPlaceholder ? null : (
                      <table.FlexRender footer={header} />
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </tfoot>
        )}
      </table>
    </div>
  )
}
