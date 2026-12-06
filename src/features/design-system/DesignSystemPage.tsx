import { useQuery } from '@tanstack/react-query'
import { MessageCircle, PackageSearch } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { catalogApi } from '@/api/catalog'
import { Button } from '@/components/ui/button'
import { DoseLabel, DoseRow, NutritionLabel, PriceTag, QuantityStepper } from '@/components/ui/commerce'
import { Alert, Badge, EmptyState, Skeleton, toast } from '@/components/ui/feedback'
import { Checkbox, Field, Input, NativeSelect, Switch } from '@/components/ui/form'
import {
  Accordion,
  ConfirmDialog,
  Modal,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/overlay'
import { ProductArt } from '@/components/ProductArt'
import { useCategories, useGoals } from '@/hooks/queries'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useUi } from '@/store/ui'
import { CATEGORY_DOSE, doseVars, goalDose } from '@/utils/dose'
import { formatCOP } from '@/utils/format'
import { ProductCard } from '@/features/catalog/ProductCard'

const colors = [
  { name: 'Papel', hex: '#FBFCF9', cls: 'bg-papel', use: 'Fondo' },
  { name: 'Bosque', hex: '#123D2D', cls: 'bg-bosque', use: 'Texto, reglas, pie de página' },
  { name: 'Menta', hex: '#DCEFE2', cls: 'bg-menta', use: 'Superficies suaves, fotos' },
  { name: 'Cobalto', hex: '#2443D1', cls: 'bg-cobalto', use: 'Acciones y enlaces' },
  { name: 'Cápsula', hex: '#FFC83D', cls: 'bg-capsula', use: 'Contador, destacados, envío gratis' },
  { name: 'Alerta', hex: '#B4321F', cls: 'bg-alerta', use: 'Agotado, errores, ahorro' },
  { name: 'WhatsApp', hex: '#128C4A', cls: 'bg-whatsapp', use: 'Solo acciones de WhatsApp' },
]

const scale = [
  { px: 72, cls: 'text-6xl', role: 'Titular del inicio' },
  { px: 48, cls: 'text-4xl', role: 'Título de página y de sección' },
  { px: 36, cls: 'text-3xl', role: 'Nombre en la ficha (ancho expandido)' },
  { px: 24, cls: 'text-2xl', role: 'Nombre en la tarjeta (ancho expandido)' },
  { px: 18, cls: 'text-lg', role: 'Texto destacado' },
  { px: 16, cls: 'text-base', role: 'Texto' },
  { px: 14, cls: 'text-sm', role: 'Ayudas, marca' },
]

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-10" aria-labelledby={title}>
      <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
        <div>
          <h2 id={title} className="text-3xl leading-none">
            {title}
          </h2>
          {note && <p className="mt-2 text-sm text-bosque/70">{note}</p>}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  )
}

export default function DesignSystemPage() {
  usePageTitle('Sistema de diseño')
  const products = useQuery({
    queryKey: ['products', 'sistema'],
    queryFn: () => catalogApi.products({ limite: 3 }),
  })
  const goals = useGoals()
  const cats = useCategories()
  const setCartOpen = useUi((s) => s.setCartOpen)
  const [qty, setQty] = useState(2)
  const [modal, setModal] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [terms, setTerms] = useState(false)

  return (
    <div className="container py-12">
      <header className="max-w-3xl pb-10">
        <h1 className="text-5xl md:text-6xl">Sistema de diseño</h1>
        <p className="mt-4 text-lg text-bosque/80">
          Tokens y componentes de la tienda. Los productos vienen de MSW: son datos de ejemplo, no el catálogo
          real.
        </p>
      </header>

      <Section title="Color" note="Paleta provisional hasta tener el logo del cliente.">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
          {colors.map((c) => (
            <li key={c.name}>
              <div className={`h-20 rounded-card border border-line ${c.cls}`} />
              <p className="mt-2 font-bold">{c.name}</p>
              <p className="num text-sm text-bosque/70">{c.hex}</p>
              <p className="text-sm">{c.use}</p>
            </li>
          ))}
        </ul>
        <h3 className="mt-10 text-2xl">Color por objetivo</h3>
        <p className="prose-width mt-2 text-sm text-bosque/70">
          Paleta de referencia del cliente (Coolors). Cada producto toma el color de su primer objetivo; sin
          objetivo, el de su categoría. El texto encima usa el color que pasa WCAG AA: tinta sobre los claros,
          blanco sobre rojo y morado. Naranja rojizo y fucsia no pasan con ningún texto: no se usan.
        </p>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {(goals.data ?? []).map((g) => {
            const d = goalDose(g.slug)
            return (
              <li key={g.id} className="panel dose-fill p-4" style={doseVars(d)}>
                <p className="wide text-xl font-black leading-none">{g.name}</p>
                <p className="num mt-6 text-sm font-semibold">
                  {d.hue} · texto {d.ink === '#FFFFFF' ? 'blanco' : 'tinta'}
                </p>
              </li>
            )
          })}
        </ul>
      </Section>

      <Section title="Forma" note="El radio dice qué tan importante es la superficie.">
        <ul className="flex flex-wrap items-end gap-6">
          {[
            ['rounded-panel', 'Panel · 28 px', 'Hero, objetivos, promoción', 'h-28 w-40'],
            ['rounded-tile', 'Tile · 20 px', 'Foto de producto, categoría', 'h-24 w-32'],
            ['rounded-card', 'Card · 12 px', 'Cajas del sistema y del panel', 'h-20 w-28'],
            ['rounded-label', 'Label · 2 px', 'Solo la etiqueta nutricional', 'h-20 w-28'],
            ['rounded-full', 'Píldora', 'Botones, chips, campos', 'h-12 w-32'],
          ].map(([r, name, use, size]) => (
            <li key={r}>
              <div className={`${r} ${size} border-2 border-bosque bg-nube`} />
              <p className="mt-2 font-bold">{name}</p>
              <p className="text-sm text-bosque/70">{use}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        title="Envases"
        note="Ilustración mientras llegan las fotos. La forma sale de la categoría; al subir una foto, la reemplaza."
      >
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {Object.entries(CATEGORY_DOSE).map(([slug, d]) => (
            <li key={slug} style={doseVars(d)}>
              <div className="dose-halo flex aspect-[4/5] items-center justify-center rounded-tile">
                <ProductArt
                  name="Nombre"
                  brand="Marca"
                  categorySlug={slug}
                  dose={d}
                  className="h-[78%] w-[78%]"
                />
              </div>
              <p className="mt-2 text-sm font-semibold">
                {cats.data?.find((c) => c.slug === slug)?.name ?? slug}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        title="Tipografía"
        note="Archivo variable. Titulares a ancho normal en negro; nombres de producto en ancho expandido (.wide); precios y códigos condensados."
      >
        <ul className="space-y-3">
          {scale.map((s) => (
            <li key={s.px} className="flex items-baseline gap-4 border-b border-line pb-3">
              <span className="num w-10 shrink-0 text-sm text-bosque/75">{s.px}</span>
              <span
                className={`${s.cls} ${s.px >= 48 ? 'font-black' : s.px >= 24 ? 'wide font-black' : ''} min-w-0 truncate`}
              >
                {s.px >= 24 ? 'Proteína Whey' : 'Envío a todo Colombia'}
              </span>
              <span className="ml-auto hidden shrink-0 text-sm text-bosque/75 sm:block">{s.role}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Botones" note="Cápsulas. Verde solo para WhatsApp.">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Agregar al carrito</Button>
          <Button variant="whatsapp">
            <MessageCircle className="h-5 w-5" aria-hidden />
            Enviar pedido por WhatsApp
          </Button>
          <Button variant="dark">Ver tienda</Button>
          <Button variant="outline">Ver detalles</Button>
          <Button variant="ghost">Vaciar carrito</Button>
          <Button variant="capsula" size="sm">
            Usar cupón
          </Button>
          <Button loading>Registrando pedido</Button>
          <Button disabled>Agotado</Button>
        </div>
      </Section>

      <Section title="Producto" note="Precio anterior solo si existió de verdad. Agregar abre el carrito.">
        {products.isPending ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="aspect-[4/5]" />
            ))}
          </div>
        ) : products.isError ? (
          <Alert tone="error" title="No cargaron los productos">
            Revisa que MSW esté activo (VITE_USE_MOCKS=true) y recarga la página.
          </Alert>
        ) : (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {products.data.items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <QuantityStepper value={qty} onChange={setQty} max={5} />
          <PriceTag price={52900} previousPrice={61900} size="lg" />
          <Button variant="outline" onClick={() => setCartOpen(true)}>
            Abrir carrito
          </Button>
        </div>
      </Section>

      <Section
        title="Etiqueta de dosis"
        note="Tabla nutricional y resumen del pedido: bordes rectos y reglas gruesas."
      >
        <div className="grid gap-6 md:grid-cols-2">
          <NutritionLabel
            serving="1 scoop (30 g)"
            rows={
              products.data?.items[0]?.nutrition ?? [
                { label: 'Proteína', amount: '24 g', dailyValue: '48 %' },
              ]
            }
          />
          <DoseLabel title="Resumen del pedido" subtitle="3 productos">
            <DoseRow label="Subtotal" value={formatCOP(269700)} thick />
            <DoseRow label="Envío" value="Se calcula con tu ciudad" />
            <DoseRow label="Descuento" value={`-${formatCOP(0)}`} />
            <DoseRow
              label="Total"
              value={<span className="condensed text-2xl">{formatCOP(269700)}</span>}
              strong
              thick
            />
          </DoseLabel>
        </div>
      </Section>

      <Section title="Formularios" note="Errores por campo, con aria-describedby.">
        <form className="grid max-w-2xl gap-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()} noValidate>
          <Field label="Nombre completo">
            {(a) => <Input {...a} autoComplete="name" defaultValue="Laura Gómez" />}
          </Field>
          <Field label="Celular" error="Escribe un celular de 10 dígitos que empiece por 3.">
            {(a) => <Input {...a} inputMode="tel" autoComplete="tel" defaultValue="30012" />}
          </Field>
          <Field label="Departamento">
            {(a) => (
              <NativeSelect {...a} defaultValue="">
                <option value="" disabled>
                  Elige un departamento
                </option>
                <option>Antioquia</option>
                <option>Cundinamarca</option>
                <option>Valle del Cauca</option>
              </NativeSelect>
            )}
          </Field>
          <Field label="Barrio" hint="Opcional. Ayuda a la transportadora.">
            {(a) => <Input {...a} />}
          </Field>
          <label className="flex items-start gap-3 sm:col-span-2">
            <Checkbox checked={terms} onCheckedChange={(v) => setTerms(v === true)} />
            <span className="text-sm">Acepto los términos y el tratamiento de mis datos personales.</span>
          </label>
          <label className="flex items-center gap-3 sm:col-span-2">
            <Switch defaultChecked />
            <span className="text-sm">Guardar esta dirección en mi cuenta</span>
          </label>
        </form>
      </Section>

      <Section title="Estados" note="Etiquetas, avisos, vacío y notificaciones.">
        <div className="flex flex-wrap gap-2">
          <Badge tone="capsula">Más vendido</Badge>
          <Badge tone="cobalto">Nuevo</Badge>
          <Badge tone="alerta">Oferta</Badge>
          <Badge tone="oscuro">Agotado</Badge>
          <Badge tone="menta">Enviado por WhatsApp</Badge>
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <Alert tone="info" title="Te escribiremos para confirmar el pago">
            Tu pedido quedó registrado. Revisa WhatsApp en el horario de atención.
          </Alert>
          <Alert tone="warn" title="Quedan pocas unidades">
            Ajustamos la cantidad al stock disponible.
          </Alert>
          <Alert tone="error" title="El precio cambió">
            Magnesio ahora cuesta {formatCOP(52900)}. Revisa el resumen antes de enviar.
          </Alert>
          <Alert tone="success" title="Mensaje copiado">
            Pégalo en el chat de WhatsApp de la tienda.
          </Alert>
        </div>
        <div className="mt-6">
          <EmptyState
            icon={<PackageSearch className="h-6 w-6" />}
            title="No encontramos productos con esos filtros"
            action={<Button variant="outline">Quitar filtros</Button>}
          >
            Prueba con otra categoría o busca por el nombre del producto.
          </EmptyState>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={() => toast.success('Agregado al carrito', 'Proteína Whey · Vainilla · 2 lb')}
          >
            Mostrar aviso
          </Button>
          <Button variant="outline" onClick={() => setModal(true)}>
            Abrir ventana
          </Button>
          <Button variant="outline" onClick={() => setConfirm(true)}>
            Pedir confirmación
          </Button>
        </div>
      </Section>

      <Section title="Pestañas y preguntas" note="Para la ficha de producto y las preguntas frecuentes.">
        <Tabs defaultValue="descripcion">
          <TabsList>
            <TabsTrigger value="descripcion">Descripción</TabsTrigger>
            <TabsTrigger value="uso">Modo de uso</TabsTrigger>
            <TabsTrigger value="advertencias">Advertencias</TabsTrigger>
          </TabsList>
          <TabsContent value="descripcion" className="prose-width py-4">
            El texto de cada producto lo entrega el cliente y se revisa contra la norma de publicidad de
            suplementos antes de publicarlo.
          </TabsContent>
          <TabsContent value="uso" className="prose-width py-4">
            Pendiente del cliente.
          </TabsContent>
          <TabsContent value="advertencias" className="prose-width py-4">
            Pendiente del cliente.
          </TabsContent>
        </Tabs>
        <div className="mt-6 max-w-2xl">
          <Accordion
            items={[
              {
                q: '¿Cómo pago mi pedido?',
                a: 'Te escribimos por WhatsApp para acordar la forma de pago. Las opciones las define la tienda.',
              },
              {
                q: '¿Necesito crear una cuenta?',
                a: 'No. Con cuenta guardas tus direcciones y ves tus pedidos anteriores.',
              },
            ]}
          />
        </div>
      </Section>

      <Modal
        open={modal}
        onOpenChange={setModal}
        title="Pedido registrado"
        description="Código HD-00123"
        footer={<Button onClick={() => setModal(false)}>Entendido</Button>}
      >
        <p>Si WhatsApp no se abrió, copia el mensaje y envíalo al chat de la tienda.</p>
      </Modal>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="¿Vaciar el carrito?"
        description="Se quitarán todos los productos. Esta acción no se puede deshacer."
        confirmLabel="Vaciar carrito"
        onConfirm={() => toast.info('Carrito vacío')}
      />
    </div>
  )
}
