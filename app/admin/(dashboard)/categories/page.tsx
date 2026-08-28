'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { FolderOpen, Package, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AdminField, adminCardClass, adminHeaderButtonClass, adminInputClass } from '@/components/admin/admin-field'
import { AdminPageHeader } from '@/components/admin/admin-page-header'
import { AdminFormDialog } from '@/components/admin/admin-form-dialog'
import { AdminDataTable, AdminNameCell } from '@/components/admin/data-table'
import { AdminStatCards } from '@/components/admin/admin-stat-cards'
import type { Catalog, Category, Product } from '@/lib/types/catalog'

type CategoryWithCatalog = Category & { catalog: Pick<Catalog, 'id' | 'name' | 'slug' | 'description'> }

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryWithCatalog[]>([])
  const [catalogs, setCatalogs] = useState<Catalog[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [name, setName] = useState('')
  const [catalogId, setCatalogId] = useState('')
  const [filterCatalogId, setFilterCatalogId] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    const [catRes, catalogRes, productRes] = await Promise.all([
      fetch('/api/admin/categories'),
      fetch('/api/admin/catalogs'),
      fetch('/api/admin/products'),
    ])
    if (catRes.ok) setCategories(await catRes.json())
    if (catalogRes.ok) {
      const data: Catalog[] = await catalogRes.json()
      setCatalogs(data)
      setCatalogId((current) => current || data[0]?.id || '')
    }
    if (productRes.ok) setProducts(await productRes.json())
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  function resetForm() {
    setName('')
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

    const body = { name, catalog_id: catalogId, ...(editingId ? { id: editingId } : {}) }
    const res = await fetch('/api/admin/categories', {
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

  function startEdit(category: CategoryWithCatalog) {
    setEditingId(category.id)
    setName(category.name)
    setCatalogId(category.catalog_id)
    setError('')
    setFormOpen(true)
  }

  const visible = useMemo(
    () => (filterCatalogId ? categories.filter((c) => c.catalog_id === filterCatalogId) : categories),
    [categories, filterCatalogId],
  )

  const productCountByCategory = useMemo(() => {
    const map = new Map<string, number>()
    for (const product of products) {
      map.set(product.category_id, (map.get(product.category_id) ?? 0) + 1)
    }
    return map
  }, [products])

  const filteredCatalog = catalogs.find((catalog) => catalog.id === filterCatalogId)
  const filteredProductCount = useMemo(() => {
    if (!filterCatalogId) return products.length
    return products.filter((product) => product.catalog_id === filterCatalogId).length
  }, [filterCatalogId, products])

  const searchFilter = useCallback((category: CategoryWithCatalog, query: string) => {
    const haystack = [category.name, category.slug, category.catalog?.name ?? ''].join(' ').toLowerCase()
    return haystack.includes(query)
  }, [])

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-8">
      <AdminPageHeader
        title="Categories Management"
        description={
          filteredCatalog
            ? `Instrument classification for ${filteredCatalog.name}.`
            : 'Organize products into categories within each catalog.'
        }
        action={
          <Button type="button" className={adminHeaderButtonClass} onClick={() => setFormOpen(true)}>
            <Plus /> Add category
          </Button>
        }
      />

      {filteredCatalog ? (
        <div className="grid gap-6 md:grid-cols-12">
          <div className={`${adminCardClass} p-6 md:col-span-4`}>
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <FolderOpen className="size-5" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">Categories</h3>
                <p className="mt-1 text-3xl font-bold tracking-tight text-primary">{visible.length}</p>
              </div>
            </div>
            <div className="mt-6 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">In this catalog</span>
                <span className="font-semibold text-foreground">{visible.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Products</span>
                <span className="font-semibold text-foreground">{filteredProductCount}</span>
              </div>
            </div>
          </div>
          <div className={`${adminCardClass} relative overflow-hidden p-6 md:col-span-8`}>
            <span className="inline-flex rounded-full bg-secondary px-2 py-1 text-xs font-semibold tracking-wide text-secondary-foreground uppercase">
              Current catalog
            </span>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">{filteredCatalog.name}</h2>
            <p className="mt-2 max-w-lg text-muted-foreground">
              {filteredCatalog.description?.trim() || 'No description yet.'}
            </p>
            <p className="mt-4 text-xs font-medium text-muted-foreground">
              {filteredProductCount} {filteredProductCount === 1 ? 'product' : 'products'}
            </p>
          </div>
        </div>
      ) : (
        <AdminStatCards
          items={[
            { label: 'Total categories', value: categories.length, icon: FolderOpen, tone: 'blue' },
            { label: 'Total products', value: products.length, icon: Package, tone: 'navy' },
          ]}
        />
      )}

      <AdminDataTable
        columns={[
          {
            id: 'name',
            header: 'Category name',
            sortable: true,
            sortValue: (row) => row.name,
            cell: (row) => <AdminNameCell icon={FolderOpen} title={row.name} subtitle={`/${row.slug}`} />,
          },
          {
            id: 'catalog',
            header: 'Parent catalog',
            sortable: true,
            sortValue: (row) => row.catalog?.name ?? '',
            cell: (row) => <span className="text-muted-foreground">{row.catalog?.name ?? '—'}</span>,
          },
          {
            id: 'products',
            header: 'Products',
            headerClassName: 'text-right',
            className: 'text-right',
            sortable: true,
            sortValue: (row) => productCountByCategory.get(row.id) ?? 0,
            cell: (row) => (
              <span className="font-medium text-foreground">{productCountByCategory.get(row.id) ?? 0}</span>
            ),
          },
        ]}
        data={visible}
        getRowId={(row) => row.id}
        loading={loading}
        searchPlaceholder="Search categories..."
        searchFilter={searchFilter}
        itemLabel="categories"
        emptyMessage={
          filterCatalogId
            ? 'No categories in this catalog — click Add category.'
            : 'No categories yet — click Add category.'
        }
        toolbar={
          <select
            value={filterCatalogId}
            onChange={(e) => setFilterCatalogId(e.target.value)}
            className={`${adminInputClass} w-auto min-w-[12rem]`}
            aria-label="Filter by catalog"
          >
            <option value="">All catalogs</option>
            {catalogs.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        }
        onEdit={startEdit}
        onDelete={async (category) => {
          await fetch('/api/admin/categories', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: category.id }),
          })
          load()
        }}
        deleteTitle="Delete this category?"
        deleteDescription={(category) =>
          `Delete “${category.name}” and all of its products? This cannot be undone.`
        }
      />

      <AdminFormDialog open={formOpen} title={editingId ? 'Edit category' : 'New category'} onClose={requestClose}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <AdminField label="Catalog">
            <select
              value={catalogId}
              onChange={(e) => setCatalogId(e.target.value)}
              className={adminInputClass}
              required
              disabled={saving}
            >
              {catalogs.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </AdminField>
          <AdminField label="Name">
            <input value={name} onChange={(e) => setName(e.target.value)} className={adminInputClass} required disabled={saving} />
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
