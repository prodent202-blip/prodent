'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { BookOpen, FolderOpen, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AdminField, adminHeaderButtonClass, adminInputClass, adminTextareaClass } from '@/components/admin/admin-field'
import { AdminPageHeader } from '@/components/admin/admin-page-header'
import { AdminFormDialog } from '@/components/admin/admin-form-dialog'
import { AdminDataTable, AdminNameCell, TruncatedCell } from '@/components/admin/data-table'
import { AdminStatCards } from '@/components/admin/admin-stat-cards'
import type { Catalog, Category } from '@/lib/types/catalog'

export default function AdminCatalogsPage() {
  const [catalogs, setCatalogs] = useState<Catalog[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    const [catalogRes, categoryRes] = await Promise.all([
      fetch('/api/admin/catalogs'),
      fetch('/api/admin/categories'),
    ])
    if (catalogRes.ok) setCatalogs(await catalogRes.json())
    if (categoryRes.ok) setCategories(await categoryRes.json())
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const categoryCountByCatalog = useMemo(() => {
    const map = new Map<string, number>()
    for (const category of categories) {
      map.set(category.catalog_id, (map.get(category.catalog_id) ?? 0) + 1)
    }
    return map
  }, [categories])

  function resetForm() {
    setName('')
    setDescription('')
    setEditingId(null)
    setError('')
  }

  function closeForm() {
    resetForm()
    setFormOpen(false)
    setSaving(false)
  }

  function requestClose() {
    if (saving) return
    closeForm()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSaving(true)

    const body = { name, description, ...(editingId ? { id: editingId } : {}) }
    const res = await fetch('/api/admin/catalogs', {
      method: editingId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (res.ok) {
      closeForm()
      load()
    } else {
      const data = await res.json()
      setError(data.error || 'Failed to save')
      setSaving(false)
    }
  }

  function startEdit(catalog: Catalog) {
    setEditingId(catalog.id)
    setName(catalog.name)
    setDescription(catalog.description || '')
    setError('')
    setFormOpen(true)
  }

  const searchFilter = useCallback((catalog: Catalog, query: string) => {
    const haystack = [catalog.name, catalog.slug, catalog.description ?? ''].join(' ').toLowerCase()
    return haystack.includes(query)
  }, [])

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-8">
      <AdminPageHeader
        title="Catalog Management"
        description="Manage high-level product catalogs and distribution lines."
        action={
          <Button type="button" className={adminHeaderButtonClass} onClick={() => setFormOpen(true)}>
            <Plus /> Add catalog
          </Button>
        }
      />

      <AdminStatCards
        items={[
          { label: 'Total catalogs', value: catalogs.length, icon: BookOpen, tone: 'navy' },
          { label: 'Total categories', value: categories.length, icon: FolderOpen, tone: 'blue' },
        ]}
      />

      <AdminDataTable
        columns={[
          {
            id: 'name',
            header: 'Catalog name',
            sortable: true,
            sortValue: (row) => row.name,
            cell: (row) => (
              <AdminNameCell icon={BookOpen} title={row.name} subtitle={`/${row.slug}`} />
            ),
          },
          {
            id: 'description',
            header: 'Description',
            cell: (row) => <TruncatedCell text={row.description} lines={1} />,
          },
          {
            id: 'categories',
            header: 'Categories',
            sortable: true,
            sortValue: (row) => categoryCountByCatalog.get(row.id) ?? 0,
            cell: (row) => (
              <span className="font-medium text-foreground">{categoryCountByCatalog.get(row.id) ?? 0}</span>
            ),
          },
        ]}
        data={catalogs}
        getRowId={(row) => row.id}
        loading={loading}
        searchPlaceholder="Search catalogs..."
        searchFilter={searchFilter}
        itemLabel="catalogs"
        emptyMessage="No catalogs yet — click Add catalog."
        onEdit={startEdit}
        onDelete={async (catalog) => {
          await fetch('/api/admin/catalogs', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: catalog.id }),
          })
          load()
        }}
        deleteTitle="Delete this catalog?"
        deleteDescription={(catalog) =>
          `Delete “${catalog.name}” and all of its categories and products? This cannot be undone.`
        }
      />

      <AdminFormDialog
        open={formOpen}
        title={editingId ? 'Edit catalog' : 'New catalog'}
        onClose={requestClose}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <AdminField label="Name">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={adminInputClass}
              required
              disabled={saving}
            />
          </AdminField>
          <AdminField label="Description">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={adminTextareaClass}
              disabled={saving}
            />
          </AdminField>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <div className="flex gap-2">
            <Button type="submit" className={adminHeaderButtonClass} disabled={saving}>
              {saving ? (editingId ? 'Saving...' : 'Creating...') : editingId ? 'Update' : 'Create'}
            </Button>
            <Button type="button" variant="outline" className={adminHeaderButtonClass} onClick={requestClose} disabled={saving}>
              Cancel
            </Button>
          </div>
        </form>
      </AdminFormDialog>
    </div>
  )
}
