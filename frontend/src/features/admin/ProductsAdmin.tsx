import { useQuery } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, ImagePlus, Search, Trash2, X } from 'lucide-react'
import { useState, type DragEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { adminApi } from '@/api/admin'
import { errorMessage } from '@/api/client'
import { Button } from '@/components/ui/button'
import { Alert, Badge, PageLoader, Skeleton } from '@/components/ui/feedback'
import { Checkbox, Field, Input, NativeSelect, Switch, Textarea } from '@/components/ui/form'
import { ProductImage } from '@/features/catalog/ProductImage'
import { TAG } from '@/features/catalog/tags'
import { useCategories, useGoals } from '@/hooks/queries'
import type { NutritionRow, Product, ProductTag, Variant } from '@/types'
import { minPrice, variantLabel } from '@/utils/catalog'
import { cn } from '@/utils/cn'
import { formatCOP, normalize } from '@/utils/format'
import { slugify, toInt, useIsAdmin, useSave } from './helpers'
import { AdminHeader, AdminSection, MutationError, ReadOnlyNote } from './ui'

export function ProductsPage() {
  const products = useQuery({ queryKey: ['admin', 'products'], queryFn: adminApi.products })
  const cats = useCategories()
  const isAdmin = useIsAdmin()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [state, setState] = useState('')
  const list = (products.data ?? []).filter(
    (p) =>
      (!q ||
        normalize(`${p.name} ${p.brand} ${p.variants.map((v) => v.sku).join(' ')}`).includes(normalize(q))) &&
      (!cat || p.categorySlug === cat) &&
      (!state || (state === 'activos' ? p.active : !p.active)),
  )
  return (
    <div>
      <AdminHeader
        title="Productos"
        actions={
          isAdmin && (
            <Button asChild>
              <Link to="/admin/productos/nuevo">Crear producto</Link>
            </Button>
          )
        }
      />
      {!isAdmin && <ReadOnlyNote />}
      <div className="mb-6 flex flex-wrap gap-3">
        <div className="relative min-w-60 flex-1">
          <label htmlFor="p-q" className="sr-only">
            Buscar productos
          </label>
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-bosque/50"
            aria-hidden
          />
          <Input
            id="p-q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Nombre, marca o SKU"
            className="rounded-full pl-12"
          />
        </div>
        <NativeSelect
          aria-label="Categoría"
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className="w-56 rounded-full"
        >
          <option value="">Todas las categorías</option>
          {cats.data?.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label="Estado"
          value={state}
          onChange={(e) => setState(e.target.value)}
          className="w-44 rounded-full"
        >
          <option value="">Activos e inactivos</option>
          <option value="activos">Activos</option>
          <option value="inactivos">Inactivos</option>
        </NativeSelect>
      </div>
      {products.isPending ? (
        <Skeleton className="h-96" />
      ) : (
        <div className="scroll-x card">
          <table className="table-base">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Presentaciones</th>
                <th className="text-right">Desde</th>
                <th className="text-right">Stock</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id} className="hover:bg-menta/40">
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-card">
                        <ProductImage src={p.images[0]} alt="" />
                      </div>
                      <div>
                        <Link to={`/admin/productos/${p.id}`} className="font-bold hover:underline">
                          {p.name}
                        </Link>
                        <p className="text-xs text-bosque/70">{p.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td>{cats.data?.find((c) => c.slug === p.categorySlug)?.name}</td>
                  <td>{p.variants.length}</td>
                  <td className="num text-right">{formatCOP(minPrice(p))}</td>
                  <td className="num text-right">{p.variants.reduce((s, v) => s + v.stock, 0)}</td>
                  <td>
                    {p.active ? <Badge tone="menta">Activo</Badge> : <Badge tone="neutral">Inactivo</Badge>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && (
            <p className="p-6 text-center text-bosque/70">Ningún producto coincide con la búsqueda.</p>
          )}
        </div>
      )}
    </div>
  )
}

const empty = (): Product => ({
  id: '',
  slug: '',
  name: '',
  brand: '',
  categorySlug: '',
  goalSlugs: [],
  description: '',
  benefits: [],
  usage: '',
  ingredients: '',
  warnings: '',
  invima: '',
  legend: '',
  servingSize: '',
  nutrition: [],
  images: [],
  tags: [],
  variants: [newVariant()],
  active: false,
  featured: false,
  soldCount: 0,
  createdAt: '',
  seoTitle: '',
  seoDescription: '',
})

function newVariant(): Variant {
  return {
    id: `nuevo-${Math.random().toString(36).slice(2, 8)}`,
    sku: '',
    size: '',
    flavor: '',
    price: 0,
    stock: 0,
    weightGrams: 0,
    lots: [],
  }
}

/** Reduce la foto a 900 px y la pasa a WebP antes de guardarla (plan §6: fotos optimizadas). */
async function toWebp(file: File, max = 900): Promise<string> {
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * scale)
  canvas.height = Math.round(bmp.height * scale)
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/webp', 0.82)
}

function Photos({
  images,
  onChange,
  name,
}: {
  images: string[]
  onChange: (i: string[]) => void
  name: string
}) {
  const [drag, setDrag] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const move = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return
    const next = [...images]
    const [x] = next.splice(from, 1)
    next.splice(to, 0, x)
    onChange(next)
  }
  const add = async (files: FileList | null) => {
    setError(null)
    if (!files) return
    try {
      const imgs = await Promise.all(
        [...files].filter((f) => f.type.startsWith('image/')).map((f) => toWebp(f)),
      )
      onChange([...images, ...imgs])
    } catch {
      setError('No pudimos leer una de las fotos. Usa JPG, PNG o WebP.')
    }
  }
  const drop = (e: DragEvent) => {
    e.preventDefault()
    if (e.dataTransfer.files.length) add(e.dataTransfer.files)
  }
  return (
    <div>
      {error && (
        <Alert tone="error" className="mb-3">
          {error}
        </Alert>
      )}
      <ul className="flex flex-wrap gap-3" aria-label="Fotos del producto">
        {images.map((src, i) => (
          <li
            key={i}
            draggable
            onDragStart={() => setDrag(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              if (drag !== null) move(drag, i)
              setDrag(null)
            }}
            className={cn(
              'relative h-28 w-28 cursor-grab overflow-hidden rounded-card border-2',
              i === 0 ? 'border-bosque' : 'border-line',
            )}
          >
            <img src={src} alt={`${name}, foto ${i + 1}`} className="h-full w-full object-cover" />
            {i === 0 && (
              <span className="absolute left-1 top-1 rounded-full bg-bosque px-2 text-xs font-bold text-white">
                Principal
              </span>
            )}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-white/90 p-0.5">
              <button
                type="button"
                onClick={() => move(i, i - 1)}
                disabled={i === 0}
                aria-label={`Mover foto ${i + 1} antes`}
                className="rounded p-1 disabled:opacity-30"
              >
                <ArrowUp className="h-4 w-4 -rotate-90" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => onChange(images.filter((_, n) => n !== i))}
                aria-label={`Quitar foto ${i + 1}`}
                className="rounded p-1 text-alerta"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => move(i, i + 1)}
                disabled={i === images.length - 1}
                aria-label={`Mover foto ${i + 1} después`}
                className="rounded p-1 disabled:opacity-30"
              >
                <ArrowDown className="h-4 w-4 -rotate-90" aria-hidden />
              </button>
            </div>
          </li>
        ))}
        <li>
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={drop}
            className="flex h-28 w-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-card border-2 border-dashed border-bosque/40 text-center text-sm hover:border-bosque"
          >
            <ImagePlus className="h-6 w-6" aria-hidden />
            Agregar fotos
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(e) => add(e.target.files)}
            />
          </label>
        </li>
      </ul>
      <p className="hint">
        Arrastra para ordenar. La primera es la principal. Se guardan en WebP de hasta 900 px.
      </p>
    </div>
  )
}

export function ProductEditPage() {
  const { id = '' } = useParams()
  const products = useQuery({ queryKey: ['admin', 'products'], queryFn: adminApi.products })
  if (products.isPending) return <PageLoader />
  if (products.isError) return <Alert tone="error">{errorMessage(products.error)}</Alert>
  const found = id === 'nuevo' ? empty() : products.data.find((p) => p.id === id)
  if (!found) return <Alert tone="error">No existe ese producto.</Alert>
  return <ProductEditor key={found.id || 'nuevo'} initial={found} />
}

function ProductEditor({ initial }: { initial: Product }) {
  const navigate = useNavigate()
  const isAdmin = useIsAdmin()
  const cats = useCategories()
  const goals = useGoals()
  const [p, setP] = useState<Product>(() => ({
    ...initial,
    benefits: initial.benefits,
    nutrition: initial.nutrition ?? [],
  }))
  const [autoSlug, setAutoSlug] = useState(!initial.id)
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((x) => ({ ...x, [k]: v }))
  const setVariant = (i: number, patch: Partial<Variant>) =>
    set(
      'variants',
      p.variants.map((v, n) => (n === i ? { ...v, ...patch } : v)),
    )
  const setNutrition = (rows: NutritionRow[]) => set('nutrition', rows)
  const category = cats.data?.find((c) => c.slug === p.categorySlug)
  const save = useSave(adminApi.saveProduct, {
    success: initial.id ? 'Producto guardado' : 'Producto creado',
    invalidate: [['admin'], ['products'], ['product']],
    onSuccess: (saved) => !initial.id && navigate(`/admin/productos/${saved.id}`, { replace: true }),
  })
  const submit = () => {
    const clean: Product = {
      ...p,
      benefits: p.benefits.map((b) => b.trim()).filter(Boolean),
      nutrition: (p.nutrition ?? []).filter((r) => r.label.trim()),
      variants: p.variants.map((v) => ({
        ...v,
        flavor: v.flavor?.trim() || undefined,
        previousPrice: v.previousPrice || undefined,
      })),
      invima: p.invima?.trim() || undefined,
      legend: p.legend?.trim() || undefined,
      servingSize: p.servingSize?.trim() || undefined,
      seoTitle: p.seoTitle?.trim() || undefined,
      seoDescription: p.seoDescription?.trim() || undefined,
    }
    save.mutate(clean)
  }
  const ro = !isAdmin

  return (
    <div>
      <Link to="/admin/productos" className="link text-sm">
        Productos
      </Link>
      <AdminHeader
        title={initial.id ? p.name || 'Producto' : 'Nuevo producto'}
        actions={
          <>
            {initial.id && p.active && (
              <Button asChild variant="outline">
                <a href={`/producto/${p.slug}`} target="_blank" rel="noopener noreferrer">
                  Ver en la tienda
                </a>
              </Button>
            )}
            {!ro && (
              <Button onClick={submit} loading={save.isPending}>
                Guardar producto
              </Button>
            )}
          </>
        }
      />
      {ro && <ReadOnlyNote />}
      <MutationError error={save.error} />

      <fieldset disabled={ro} className="grid gap-10 xl:grid-cols-[1fr_22rem]">
        <div>
          <AdminSection title="Datos básicos">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nombre">
                {(a) => (
                  <Input
                    {...a}
                    value={p.name}
                    onChange={(e) =>
                      setP((x) => ({
                        ...x,
                        name: e.target.value,
                        slug: autoSlug ? slugify(e.target.value) : x.slug,
                      }))
                    }
                  />
                )}
              </Field>
              <Field label="Marca">
                {(a) => <Input {...a} value={p.brand} onChange={(e) => set('brand', e.target.value)} />}
              </Field>
              <Field label="URL" hint={`/producto/${p.slug || '…'}`}>
                {(a) => (
                  <Input
                    {...a}
                    value={p.slug}
                    onChange={(e) => {
                      setAutoSlug(false)
                      set('slug', slugify(e.target.value))
                    }}
                  />
                )}
              </Field>
              <Field label="Categoría">
                {(a) => (
                  <NativeSelect
                    {...a}
                    value={p.categorySlug}
                    onChange={(e) => set('categorySlug', e.target.value)}
                  >
                    <option value="">Elige una categoría</option>
                    {cats.data?.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </NativeSelect>
                )}
              </Field>
            </div>
            <fieldset className="mt-4">
              <legend className="label">Objetivos</legend>
              <div className="flex flex-wrap gap-3">
                {goals.data?.map((g) => (
                  <label key={g.id} className="flex items-center gap-2">
                    <Checkbox
                      checked={p.goalSlugs.includes(g.slug)}
                      onCheckedChange={(c) =>
                        set(
                          'goalSlugs',
                          c === true ? [...p.goalSlugs, g.slug] : p.goalSlugs.filter((x) => x !== g.slug),
                        )
                      }
                    />
                    {g.name}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="mt-4">
              <legend className="label">Etiquetas</legend>
              <div className="flex flex-wrap gap-3">
                {(Object.keys(TAG) as ProductTag[]).map((t) => (
                  <label key={t} className="flex items-center gap-2">
                    <Checkbox
                      checked={p.tags.includes(t)}
                      onCheckedChange={(c) =>
                        set('tags', c === true ? [...p.tags, t] : p.tags.filter((x) => x !== t))
                      }
                    />
                    {TAG[t].label}
                  </label>
                ))}
              </div>
            </fieldset>
          </AdminSection>

          <AdminSection title="Fotos">
            <Photos images={p.images} onChange={(i) => set('images', i)} name={p.name} />
          </AdminSection>

          <AdminSection
            title="Presentaciones"
            actions={
              <Button
                size="sm"
                variant="outline"
                onClick={() => set('variants', [...p.variants, newVariant()])}
              >
                Agregar presentación
              </Button>
            }
          >
            <p className="mb-3 text-sm text-bosque/70">
              El stock se maneja en Inventario. El precio anterior solo se registra si el producto se vendió
              de verdad a ese precio.
            </p>
            <div className="space-y-4">
              {p.variants.map((v, i) => (
                <div key={v.id} className="card grid gap-3 p-4 sm:grid-cols-3">
                  <Field label="Sabor" hint="Opcional">
                    {(a) => (
                      <Input
                        {...a}
                        value={v.flavor ?? ''}
                        onChange={(e) => setVariant(i, { flavor: e.target.value })}
                      />
                    )}
                  </Field>
                  <Field label="Presentación">
                    {(a) => (
                      <Input
                        {...a}
                        value={v.size}
                        onChange={(e) => setVariant(i, { size: e.target.value })}
                        placeholder="500 g, 60 cápsulas…"
                      />
                    )}
                  </Field>
                  <Field label="SKU">
                    {(a) => (
                      <Input
                        {...a}
                        value={v.sku}
                        onChange={(e) => setVariant(i, { sku: e.target.value.toUpperCase() })}
                      />
                    )}
                  </Field>
                  <Field label="Precio">
                    {(a) => (
                      <Input
                        {...a}
                        inputMode="numeric"
                        value={v.price || ''}
                        onChange={(e) => setVariant(i, { price: toInt(e.target.value) })}
                      />
                    )}
                  </Field>
                  <Field label="Precio anterior" hint="Opcional">
                    {(a) => (
                      <Input
                        {...a}
                        inputMode="numeric"
                        value={v.previousPrice || ''}
                        onChange={(e) => setVariant(i, { previousPrice: toInt(e.target.value) || undefined })}
                      />
                    )}
                  </Field>
                  <Field label="Peso (g)" hint="Para calcular envíos">
                    {(a) => (
                      <Input
                        {...a}
                        inputMode="numeric"
                        value={v.weightGrams || ''}
                        onChange={(e) => setVariant(i, { weightGrams: toInt(e.target.value) })}
                      />
                    )}
                  </Field>
                  <div className="flex items-center justify-between sm:col-span-3">
                    <p className="text-sm">
                      {variantLabel(v) || 'Sin nombre'} · stock <b className="num">{v.stock}</b>
                    </p>
                    {p.variants.length > 1 && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          set(
                            'variants',
                            p.variants.filter((_, n) => n !== i),
                          )
                        }
                      >
                        <Trash2 className="h-4 w-4" aria-hidden />
                        Quitar
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </AdminSection>

          <AdminSection title="Textos de la ficha">
            <p className="mb-3 text-sm text-bosque/70">
              Revisa estos textos contra la norma de publicidad de suplementos antes de activar (plan §7).
            </p>
            <div className="space-y-4">
              <Field label="Descripción">
                {(a) => (
                  <Textarea
                    {...a}
                    rows={4}
                    value={p.description}
                    onChange={(e) => set('description', e.target.value)}
                  />
                )}
              </Field>
              <Field label="Beneficios" hint="Uno por línea.">
                {(a) => (
                  <Textarea
                    {...a}
                    rows={3}
                    value={p.benefits.join('\n')}
                    onChange={(e) => set('benefits', e.target.value.split('\n'))}
                  />
                )}
              </Field>
              <Field label="Modo de uso">
                {(a) => (
                  <Textarea {...a} rows={3} value={p.usage} onChange={(e) => set('usage', e.target.value)} />
                )}
              </Field>
              <Field label="Ingredientes">
                {(a) => (
                  <Textarea
                    {...a}
                    rows={3}
                    value={p.ingredients}
                    onChange={(e) => set('ingredients', e.target.value)}
                  />
                )}
              </Field>
              <Field label="Advertencias">
                {(a) => (
                  <Textarea
                    {...a}
                    rows={3}
                    value={p.warnings}
                    onChange={(e) => set('warnings', e.target.value)}
                  />
                )}
              </Field>
            </div>
          </AdminSection>

          <AdminSection
            title="Tabla nutricional"
            actions={
              <Button
                size="sm"
                variant="outline"
                onClick={() => setNutrition([...(p.nutrition ?? []), { label: '', amount: '' }])}
              >
                Agregar fila
              </Button>
            }
          >
            <Field label="Porción" hint="Opcional, por ejemplo 1 scoop (30 g)" className="mb-3 max-w-sm">
              {(a) => (
                <Input
                  {...a}
                  value={p.servingSize ?? ''}
                  onChange={(e) => set('servingSize', e.target.value)}
                />
              )}
            </Field>
            <div className="space-y-2">
              {(p.nutrition ?? []).map((r, i) => {
                const upd = (patch: Partial<NutritionRow>) =>
                  setNutrition(p.nutrition!.map((x, n) => (n === i ? { ...x, ...patch } : x)))
                return (
                  <div key={i} className="flex flex-wrap items-center gap-2">
                    <Input
                      aria-label="Nutriente"
                      placeholder="Proteína"
                      value={r.label}
                      onChange={(e) => upd({ label: e.target.value })}
                      className="h-10 min-w-40 flex-1"
                    />
                    <Input
                      aria-label="Cantidad"
                      placeholder="24 g"
                      value={r.amount}
                      onChange={(e) => upd({ amount: e.target.value })}
                      className="h-10 w-28"
                    />
                    <Input
                      aria-label="% valor diario"
                      placeholder="48 %"
                      value={r.dailyValue ?? ''}
                      onChange={(e) => upd({ dailyValue: e.target.value || undefined })}
                      className="h-10 w-24"
                    />
                    <label className="flex items-center gap-2 text-sm">
                      <Checkbox checked={!!r.indent} onCheckedChange={(c) => upd({ indent: c === true })} />
                      Subrenglón
                    </label>
                    <button
                      type="button"
                      onClick={() => setNutrition(p.nutrition!.filter((_, n) => n !== i))}
                      aria-label="Quitar fila"
                      className="rounded-full p-2 hover:bg-alerta-soft"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                )
              })}
            </div>
          </AdminSection>
        </div>

        <aside className="space-y-6">
          <section className="space-y-3">
            <h2 className="text-2xl">Publicación</h2>
            <label className="flex items-center gap-3">
              <Switch checked={p.active} onCheckedChange={(v) => set('active', v)} />
              Activo en la tienda
            </label>
            <label className="flex items-center gap-3">
              <Switch checked={p.featured} onCheckedChange={(v) => set('featured', v)} />
              Destacado
            </label>
            {category?.requiresInvima && !p.invima?.trim() && (
              <Alert tone="warn">
                {category.name} exige registro sanitario INVIMA para activar el producto.
              </Alert>
            )}
          </section>
          <section className="space-y-3">
            <h2 className="text-2xl">Regulatorio</h2>
            <Field
              label="Registro sanitario INVIMA"
              hint={category?.requiresInvima ? 'Obligatorio en esta categoría.' : 'Si aplica.'}
            >
              {(a) => <Input {...a} value={p.invima ?? ''} onChange={(e) => set('invima', e.target.value)} />}
            </Field>
            <Field label="Leyenda obligatoria" hint="Texto exacto que exige la norma, si aplica.">
              {(a) => (
                <Textarea
                  {...a}
                  rows={3}
                  value={p.legend ?? ''}
                  onChange={(e) => set('legend', e.target.value)}
                />
              )}
            </Field>
          </section>
          <section className="space-y-3">
            <h2 className="text-2xl">SEO</h2>
            <Field label="Título en Google" hint={`${(p.seoTitle ?? '').length}/60. Vacío = nombre y marca.`}>
              {(a) => (
                <Input
                  {...a}
                  maxLength={60}
                  value={p.seoTitle ?? ''}
                  onChange={(e) => set('seoTitle', e.target.value)}
                />
              )}
            </Field>
            <Field label="Descripción en Google" hint={`${(p.seoDescription ?? '').length}/155`}>
              {(a) => (
                <Textarea
                  {...a}
                  rows={3}
                  maxLength={155}
                  value={p.seoDescription ?? ''}
                  onChange={(e) => set('seoDescription', e.target.value)}
                />
              )}
            </Field>
          </section>
        </aside>
      </fieldset>
    </div>
  )
}
