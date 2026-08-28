'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import { BookOpen, ChevronDown, ChevronUp, CornerDownRight, FolderOpen, ImageIcon, Package, Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AdminField, adminHeaderButtonClass, adminInputClass } from '@/components/admin/admin-field'
import { AdminPageHeader } from '@/components/admin/admin-page-header'
import { AdminFormDialog } from '@/components/admin/admin-form-dialog'
import { AdminDataTable } from '@/components/admin/data-table'
import { AdminStatCards } from '@/components/admin/admin-stat-cards'
import { stripHtml } from '@/lib/utils'
import { ProductDescriptionEditor } from '@/components/admin/product-description-editor'
import {
  getProductCoverUrl,
  getProductImageUrls,
  type Catalog,
  type Category,
  type Product,
  type ProductWithRelations,
} from '@/lib/types/catalog'

type FormImage = {
  url: string
}

function imagesFromProduct(product: Product): FormImage[] {
  if (product.images?.length) {
    return product.images.map((img) => ({ url: img.image_url }))
  }
  if (product.image_url) return [{ url: product.image_url }]
  return []
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductWithRelations[]>([])
  const [catalogs, setCatalogs] = useState<Catalog[]>([])
  const [categories, setCategories] = useState<(Category & { catalog: Catalog })[]>([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [catalogId, setCatalogId] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [filterCatalogId, setFilterCatalogId] = useState('')
  const [filterCategoryId, setFilterCategoryId] = useState('')
  const [images, setImages] = useState<FormImage[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    const [prodRes, catRes, catalogRes] = await Promise.all([
      fetch('/api/admin/products'),
      fetch('/api/admin/categories'),
      fetch('/api/admin/catalogs'),
    ])
    if (prodRes.ok) setProducts(await prodRes.json())
    if (catalogRes.ok) {
      const data: Catalog[] = await catalogRes.json()
      setCatalogs(data)
      setCatalogId((current) => current || data[0]?.id || '')
    }
    if (catRes.ok) setCategories(await catRes.json())
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('new') === '1') {
      setFormOpen(true)
      window.history.replaceState({}, '', '/admin/products')
    }
  }, [])

  const formCategories = categories.filter((c) => c.catalog_id === catalogId)
  const filterCategories = filterCatalogId
    ? categories.filter((c) => c.catalog_id === filterCatalogId)
    : categories

  useEffect(() => {
    if (formCategories.length > 0 && !formCategories.find((c) => c.id === categoryId)) {
      setCategoryId(formCategories[0].id)
    }
  }, [catalogId, formCategories, categoryId])

  useEffect(() => {
    if (filterCategoryId && !filterCategories.find((c) => c.id === filterCategoryId)) {
      setFilterCategoryId('')
    }
  }, [filterCatalogId, filterCategories, filterCategoryId])

  function resetForm() {
    setName('')
    setDescription('')
    setImages([])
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

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (files.length === 0) return

    setUploading(true)
    setError('')

    const uploaded: FormImage[] = []
    for (const file of files) {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/admin/upload', { method: 'POST', body: formData })
      if (res.ok) {
        const { url } = await res.json()
        uploaded.push({ url })
      } else {
        const data = await res.json()
        setError(data.error || 'Upload failed')
        break
      }
    }

    if (uploaded.length > 0) {
      setImages((prev) => [...prev, ...uploaded])
    }
    setUploading(false)
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  function moveImage(index: number, direction: -1 | 1) {
    setImages((prev) => {
      const nextIndex = index + direction
      if (nextIndex < 0 || nextIndex >= prev.length) return prev
      const next = [...prev]
      const tmp = next[index]
      next[index] = next[nextIndex]
      next[nextIndex] = tmp
      return next
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSaving(true)

    const body = {
      name,
      description,
      catalog_id: catalogId,
      category_id: categoryId,
      image_urls: images.map((img) => img.url),
      ...(editingId ? { id: editingId } : {}),
    }

    const res = await fetch('/api/admin/products', {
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

  function startEdit(product: ProductWithRelations) {
    setEditingId(product.id)
    setName(product.name)
    setDescription(product.description || '')
    setCatalogId(product.catalog_id)
    setCategoryId(product.category_id)
    setImages(imagesFromProduct(product))
    setError('')
    setFormOpen(true)
  }

  const visible = useMemo(() => {
    return products.filter((product) => {
      if (filterCatalogId && product.catalog_id !== filterCatalogId) return false
      if (filterCategoryId && product.category_id !== filterCategoryId) return false
      return true
    })
  }, [products, filterCatalogId, filterCategoryId])

  const searchFilter = useCallback((product: ProductWithRelations, query: string) => {
    const haystack = [product.name, product.slug, stripHtml(product.description)].join(' ').toLowerCase()
    return haystack.includes(query)
  }, [])

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-8">
      <AdminPageHeader
        title="Products"
        description="Add products with images and descriptions for WhatsApp enquiry."
        action={
          <Button type="button" className={adminHeaderButtonClass} onClick={() => setFormOpen(true)}>
            <Plus /> Add product
          </Button>
        }
      />

      <AdminStatCards
        items={[
          { label: 'Total products', value: products.length, icon: Package, tone: 'navy' },
          { label: 'Catalogs', value: catalogs.length, icon: BookOpen, tone: 'blue' },
          { label: 'Categories', value: categories.length, icon: FolderOpen, tone: 'steel' },
        ]}
      />

      <AdminDataTable
        columns={[
          {
            id: 'name',
            header: 'Product',
            sortable: true,
            sortValue: (row) => row.name,
            cell: (row) => {
              const cover = getProductCoverUrl(row)
              const snippet = stripHtml(row.description)
              return (
                <div className="flex items-center gap-3">
                  {cover ? (
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                      <Image src={cover} alt="" fill sizes="48px" className="object-cover" />
                    </div>
                  ) : (
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground">
                      <ImageIcon className="size-5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{row.name}</p>
                    {snippet ? (
                      <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{snippet}</p>
                    ) : null}
                  </div>
                </div>
              )
            },
          },
          {
            id: 'slug',
            header: 'Slug',
            sortable: true,
            sortValue: (row) => row.slug,
            cell: (row) => <span className="font-mono text-xs text-muted-foreground">{row.slug}</span>,
          },
          {
            id: 'hierarchy',
            header: 'Catalog / Category',
            sortable: true,
            sortValue: (row) => `${row.catalog?.name ?? ''} ${row.category?.name ?? ''}`,
            cell: (row) => (
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">{row.catalog?.name ?? '—'}</span>
                <div className="flex items-center gap-1">
                  <CornerDownRight className="size-3.5 text-muted-foreground" />
                  <span className="rounded bg-[var(--admin-surface-high)] px-2 py-0.5 text-xs font-medium text-foreground">
                    {row.category?.name ?? '—'}
                  </span>
                </div>
              </div>
            ),
          },
          {
            id: 'images',
            header: 'Images',
            headerClassName: 'text-right',
            className: 'text-right',
            sortable: true,
            sortValue: (row) => getProductImageUrls(row).length,
            cell: (row) => (
              <span className="font-medium text-foreground">{getProductImageUrls(row).length}</span>
            ),
          },
        ]}
        data={visible}
        getRowId={(row) => row.id}
        loading={loading}
        searchPlaceholder="Search products..."
        searchFilter={searchFilter}
        defaultPageSize={20}
        itemLabel="products"
        emptyMessage={
          filterCatalogId || filterCategoryId
            ? 'No products match these filters — click Add product.'
            : 'No products yet — click Add product.'
        }
        toolbar={
          <>
            <select
              value={filterCatalogId}
              onChange={(e) => {
                setFilterCatalogId(e.target.value)
                setFilterCategoryId('')
              }}
              className={`${adminInputClass} w-auto min-w-[11rem]`}
              aria-label="Filter by catalog"
            >
              <option value="">All catalogs</option>
              {catalogs.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={filterCategoryId}
              onChange={(e) => setFilterCategoryId(e.target.value)}
              className={`${adminInputClass} w-auto min-w-[11rem]`}
              aria-label="Filter by category"
            >
              <option value="">All categories</option>
              {filterCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </>
        }
        onEdit={startEdit}
        onDelete={async (product) => {
          await fetch('/api/admin/products', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: product.id }),
          })
          load()
        }}
        deleteTitle="Delete this product?"
        deleteDescription={(product) => `Delete “${product.name}”? This cannot be undone.`}
      />

      <AdminFormDialog
        open={formOpen}
        title={editingId ? 'Edit product' : 'New product'}
        onClose={requestClose}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <AdminField label="Catalog">
            <select
              value={catalogId}
              onChange={(e) => setCatalogId(e.target.value)}
              className={adminInputClass}
              required
            >
              {catalogs.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </AdminField>
          <AdminField label="Category">
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={adminInputClass}
              required
            >
              {formCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </AdminField>
          <AdminField label="Name">
            <input value={name} onChange={(e) => setName(e.target.value)} className={adminInputClass} required />
          </AdminField>
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-foreground">Description</span>
            <ProductDescriptionEditor
              key={editingId ?? 'new'}
              value={description}
              onChange={setDescription}
            />
          </div>
          <AdminField label="Product images">
            <input type="file" accept="image/*" multiple onChange={handleUpload} className="text-sm" />
            {uploading ? <p className="text-xs text-muted-foreground">Uploading...</p> : null}
            <p className="text-xs text-muted-foreground">
              The first image is the cover. Use the arrows to reorder.
            </p>
            {images.length > 0 ? (
              <ul className="mt-2 flex flex-col gap-2">
                {images.map((image, index) => (
                  <li
                    key={`${image.url}-${index}`}
                    className="flex items-center gap-3 rounded-lg border border-border p-2"
                  >
                    <div className="relative size-16 shrink-0 overflow-hidden rounded-md border border-border">
                      <Image src={image.url} alt={`Image ${index + 1}`} fill className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      {index === 0 ? (
                        <span className="inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                          Cover
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">Image {index + 1}</span>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="outline"
                        onClick={() => moveImage(index, -1)}
                        disabled={index === 0}
                        aria-label="Move image up"
                      >
                        <ChevronUp />
                      </Button>
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="outline"
                        onClick={() => moveImage(index, 1)}
                        disabled={index === images.length - 1}
                        aria-label="Move image down"
                      >
                        <ChevronDown />
                      </Button>
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="destructive"
                        onClick={() => removeImage(index)}
                        aria-label="Remove image"
                      >
                        <X />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
          </AdminField>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <div className="flex gap-2">
            <Button type="submit" className={adminHeaderButtonClass} disabled={saving || uploading}>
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
