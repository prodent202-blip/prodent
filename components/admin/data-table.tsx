'use client'

import { useEffect, useMemo, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ArrowDown, ArrowUp, ArrowUpDown, Pencil, Search, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { adminCardClass, adminInputClass } from '@/components/admin/admin-field'
import { AdminConfirmDialog } from '@/components/admin/admin-confirm-dialog'
import { cn } from '@/lib/utils'

export type AdminTableColumn<T> = {
  id: string
  header: string
  sortable?: boolean
  sortValue?: (row: T) => string | number
  className?: string
  headerClassName?: string
  cell: (row: T) => React.ReactNode
}

type AdminDataTableProps<T> = {
  columns: AdminTableColumn<T>[]
  data: T[]
  getRowId: (row: T) => string
  loading?: boolean
  searchPlaceholder?: string
  searchFilter: (row: T, query: string) => boolean
  toolbar?: React.ReactNode
  emptyMessage: string
  defaultPageSize?: number
  pageSizeOptions?: number[]
  itemLabel?: string
  onEdit?: (row: T) => void
  onDelete?: (row: T) => void | Promise<void>
  deleteTitle?: string
  deleteDescription?: (row: T) => string
  className?: string
}

const DEFAULT_PAGE_SIZES = [10, 20, 50]

export function TruncatedCell({ text, lines = 2 }: { text: string | null | undefined; lines?: 1 | 2 }) {
  if (!text?.trim()) {
    return <span className="text-muted-foreground">—</span>
  }

  return (
    <span
      title={text}
      className={cn('block max-w-2xl text-sm text-muted-foreground', lines === 1 ? 'truncate' : 'line-clamp-2')}
    >
      {text}
    </span>
  )
}

export function AdminNameCell({
  icon: Icon,
  title,
  subtitle,
}: {
  icon?: LucideIcon
  title: string
  subtitle?: string
}) {
  return (
    <div className="flex items-center gap-3">
      {Icon ? (
        <div className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground">
          <Icon className="size-5" />
        </div>
      ) : null}
      <div className="min-w-0">
        <p className="font-semibold text-foreground">{title}</p>
        {subtitle ? <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p> : null}
      </div>
    </div>
  )
}

export function AdminDataTable<T>({
  columns,
  data,
  getRowId,
  loading = false,
  searchPlaceholder = 'Search...',
  searchFilter,
  toolbar,
  emptyMessage,
  defaultPageSize = 10,
  pageSizeOptions = DEFAULT_PAGE_SIZES,
  itemLabel = 'results',
  onEdit,
  onDelete,
  deleteTitle = 'Delete this item?',
  deleteDescription = () => 'This action cannot be undone.',
  className,
}: AdminDataTableProps<T>) {
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [sort, setSort] = useState<{ id: string; dir: 'asc' | 'desc' } | null>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(defaultPageSize)
  const [pendingDelete, setPendingDelete] = useState<T | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query.trim().toLowerCase()), 250)
    return () => window.clearTimeout(timer)
  }, [query])

  useEffect(() => {
    setPage(1)
  }, [debounced, data, pageSize])

  const filtered = useMemo(() => {
    if (!debounced) return data
    return data.filter((row) => searchFilter(row, debounced))
  }, [data, debounced, searchFilter])

  const sorted = useMemo(() => {
    if (!sort) return filtered
    const column = columns.find((col) => col.id === sort.id)
    if (!column?.sortValue) return filtered

    const copy = [...filtered]
    copy.sort((a, b) => {
      const av = column.sortValue!(a)
      const bv = column.sortValue!(b)
      const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv))
      return sort.dir === 'asc' ? cmp : -cmp
    })
    return copy
  }, [columns, filtered, sort])

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pageRows = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const from = sorted.length === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const to = Math.min(currentPage * pageSize, sorted.length)
  const hasActions = Boolean(onEdit || onDelete)

  function toggleSort(column: AdminTableColumn<T>) {
    if (!column.sortable || !column.sortValue) return
    setSort((prev) => {
      if (prev?.id !== column.id) return { id: column.id, dir: 'asc' }
      return { id: column.id, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
    })
  }

  async function confirmDelete() {
    if (!pendingDelete || !onDelete) return
    setDeleting(true)
    try {
      await onDelete(pendingDelete)
      setPendingDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className={cn(adminCardClass, 'flex min-h-0 flex-1 flex-col overflow-hidden', className)}>
      <div className="flex shrink-0 flex-col gap-3 border-b border-border bg-muted p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className={cn(adminInputClass, 'h-11 bg-card pl-9')}
            aria-label="Search table"
          />
        </div>
        {toolbar ? <div className="flex flex-wrap items-center gap-2">{toolbar}</div> : null}
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="sticky top-0 z-10">
            <tr className="border-b border-border bg-card">
              {columns.map((column) => (
                <th
                  key={column.id}
                  className={cn(
                    'px-4 py-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase',
                    column.headerClassName,
                  )}
                >
                  {column.sortable && column.sortValue ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(column)}
                      className="inline-flex items-center gap-1 hover:text-foreground"
                    >
                      {column.header}
                      <SortIcon active={sort?.id === column.id} dir={sort?.id === column.id ? sort.dir : undefined} />
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              ))}
              {hasActions ? (
                <th className="px-4 py-3 text-right text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Actions
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length + (hasActions ? 1 : 0)} className="px-4 py-10 text-center text-muted-foreground">
                  Loading...
                </td>
              </tr>
            ) : pageRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (hasActions ? 1 : 0)} className="px-4 py-10 text-center text-muted-foreground">
                  {data.length === 0 && !debounced
                    ? emptyMessage
                    : `No results for “${query.trim() || 'your filters'}”.`}
                </td>
              </tr>
            ) : (
              pageRows.map((row, index) => (
                <tr
                  key={getRowId(row)}
                  className={cn(
                    'border-b border-border last:border-b-0',
                    index % 2 === 1 ? 'bg-muted/60' : 'bg-card',
                    'hover:bg-muted',
                  )}
                >
                  {columns.map((column) => (
                    <td key={column.id} className={cn('px-4 py-3.5 align-middle', column.className)}>
                      {column.cell(row)}
                    </td>
                  ))}
                  {hasActions ? (
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1">
                        {onEdit ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Edit"
                            className="text-primary hover:bg-muted hover:text-accent"
                            onClick={() => onEdit(row)}
                          >
                            <Pencil />
                          </Button>
                        ) : null}
                        {onDelete ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Delete"
                            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setPendingDelete(row)}
                          >
                            <Trash2 />
                          </Button>
                        ) : null}
                      </div>
                    </td>
                  ) : null}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex shrink-0 flex-col gap-3 border-t border-border bg-muted/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {from} to {to} of {sorted.length} {itemLabel}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            Rows
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className={cn(adminInputClass, 'h-8 w-auto bg-card py-0')}
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            {pageNumbers(currentPage, totalPages).map((item, i) =>
              item === 'ellipsis' ? (
                <span key={`e-${i}`} className="px-1.5 text-sm text-muted-foreground">
                  …
                </span>
              ) : (
                <Button
                  key={item}
                  type="button"
                  variant={item === currentPage ? 'default' : 'outline'}
                  size="sm"
                  className="size-8 p-0"
                  aria-current={item === currentPage ? 'page' : undefined}
                  onClick={() => setPage(item)}
                >
                  {item}
                </Button>
              ),
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages || sorted.length === 0}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      <AdminConfirmDialog
        open={pendingDelete !== null}
        title={deleteTitle}
        description={pendingDelete ? deleteDescription(pendingDelete) : ''}
        pending={deleting}
        onCancel={() => {
          if (!deleting) setPendingDelete(null)
        }}
        onConfirm={confirmDelete}
      />
    </div>
  )
}

function SortIcon({ active, dir }: { active: boolean; dir?: 'asc' | 'desc' }) {
  if (!active) return <ArrowUpDown className="size-3.5 opacity-40" />
  if (dir === 'desc') return <ArrowDown className="size-3.5" />
  return <ArrowUp className="size-3.5" />
}

function pageNumbers(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

  const items: Array<number | 'ellipsis'> = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  if (start > 2) items.push('ellipsis')
  for (let n = start; n <= end; n += 1) items.push(n)
  if (end < total - 1) items.push('ellipsis')
  items.push(total)
  return items
}
