'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { ChevronDown, ChevronUp, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AdminField, adminInputClass, adminTextareaClass } from '@/components/admin/admin-field'
import {
  getProductCoverUrl,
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
  const [images, setImages] = useState<FormImage[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    const [prodRes, catRes, catalogRes] = await Promise.all([
      fetch('/api/admin/products'),
      fetch('/api/admin/categories'),
      fetch('/api/admin/catalogs'),
    ])
    if (prodRes.ok) setProducts(await prodRes.json())
    if (catalogRes.ok) {
      const data = await catalogRes.json()
      setCatalogs(data)
      if (!catalogId && data.length > 0) setCatalogId(data[0].id)
    }
    if (catRes.ok) setCategories(await catRes.json())
    setLoading(false)
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- preserve existing admin data-loading behavior
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filteredCategories = categories.filter((c) => c.catalog_id === catalogId)

  useEffect(() => {
    if (filteredCategories.length > 0 && !filteredCategories.find((c) => c.id === categoryId)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- preserve existing admin category-selection behavior
      setCategoryId(filteredCategories[0].id)
    }
  }, [catalogId, filteredCategories, categoryId])

  function resetForm() {
    setName('')
    setDescription('')
    setImages([])
    setEditingId(null)
    setError('')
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
      resetForm()
      load()
    } else {
      const data = await res.json()
      setError(data.error || 'Failed to save')
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this product?')) return
    await fetch('/api/admin/products', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    load()
  }

  function startEdit(product: ProductWithRelations) {
    setEditingId(product.id)
    setName(product.name)
    setDescription(product.description || '')
    setCatalogId(product.catalog_id)
    setCategoryId(product.category_id)
    setImages(imagesFromProduct(product))
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground">Products</h1>

      <form onSubmit={handleSubmit} className="mt-6 max-w-lg space-y-4 rounded-2xl border border-border bg-card p-6">
        <h2 className="font-semibold">{editingId ? 'Edit product' : 'New product'}</h2>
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
            {filteredCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField label="Name">
          <input value={name} onChange={(e) => setName(e.target.value)} className={adminInputClass} required />
        </AdminField>
        <AdminField label="Description">
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} className={adminTextareaClass} />
        </AdminField>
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
          <Button type="submit">{editingId ? 'Update' : 'Create'}</Button>
          {editingId ? (
            <Button type="button" variant="outline" onClick={resetForm}>
              Cancel
            </Button>
          ) : null}
        </div>
      </form>

      <div className="mt-8">
        {loading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : products.length === 0 ? (
          <p className="text-muted-foreground">No products yet.</p>
        ) : (
          <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
            {products.map((product) => {
              const coverUrl = getProductCoverUrl(product)
              const extraCount = Math.max((product.images?.length ?? 0) - 1, 0)
              return (
                <li key={product.id} className="flex items-center justify-between gap-4 p-4">
                  <div className="flex items-center gap-4">
                    {coverUrl ? (
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-border">
                        <Image src={coverUrl} alt={product.name} fill className="object-cover" />
                      </div>
                    ) : null}
                    <div>
                      <p className="font-medium text-foreground">{product.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {product.catalog?.name} · {product.category?.name}
                        {extraCount > 0 ? ` · +${extraCount} more image${extraCount === 1 ? '' : 's'}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button size="sm" variant="outline" onClick={() => startEdit(product)}>
                      Edit
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(product.id)}>
                      Delete
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
