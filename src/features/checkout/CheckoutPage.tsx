import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { ShoppingBag } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import type { z } from 'zod'
import { accountApi } from '@/api/account'
import { storeApi } from '@/api/catalog'
import { errorMessage } from '@/api/client'
import { Seo } from '@/components/Seo'
import { Button } from '@/components/ui/button'
import { Alert, EmptyState } from '@/components/ui/feedback'
import { Checkbox, Field, Input, NativeSelect, Textarea } from '@/components/ui/form'
import { WhatsAppIcon } from '@/components/WhatsAppFab'
import { useSettings, useZones } from '@/hooks/queries'
import { useAuth } from '@/store/auth'
import { useCart } from '@/store/cart'
import type { OrderConflict } from '@/types'
import { cn } from '@/utils/cn'
import { DEPARTMENTS } from '@/utils/colombia'
import { normalize } from '@/utils/format'
import { checkoutSchema } from '@/utils/validation'
import { buildWhatsAppMessage, waLink } from '@/utils/whatsapp'
import { CartLines, CouponForm, OrderSummary } from '../cart/CartParts'
import { useCartTotals } from '../cart/useCartTotals'
import { saveLastOrder } from '../orders/lastOrder'

type FormIn = z.input<typeof checkoutSchema>
type FormOut = z.output<typeof checkoutSchema>

export default function CheckoutPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const user = useAuth((s) => s.user)
  const { settings } = useSettings()
  const zones = useZones()
  const { clear, applyConflict, setShipTo, shipTo, couponCode } = useCart()
  const [error, setError] = useState<string | null>(null)
  const addresses = useQuery({
    queryKey: ['me', 'addresses'],
    queryFn: accountApi.addresses,
    enabled: user?.role === 'CLIENTE',
  })

  const f = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: user?.name ?? '',
      phone: user?.phone ?? '',
      email: user?.email ?? '',
      department: shipTo?.department ?? '',
      city: shipTo?.city ?? '',
      address: '',
      saveAddress: false,
    },
  })
  const e = f.formState.errors
  const [department, city] = useWatch({ control: f.control, name: ['department', 'city'] })
  const t = useCartTotals({ department, city })

  // Con direcciones guardadas, se precarga la primera (plan §4.5, paso 1).
  const prefilled = useRef(false)
  useEffect(() => {
    const first = addresses.data?.[0]
    if (prefilled.current || !first) return
    prefilled.current = true
    const { id: _id, label: _label, ...rest } = first
    f.reset({
      ...f.getValues(),
      ...rest,
      email: rest.email ?? '',
      document: rest.document ?? '',
      neighborhood: rest.neighborhood ?? '',
      notes: rest.notes ?? '',
    })
  }, [addresses.data, f])

  const cities = (zones.data ?? [])
    .filter((z) => z.city && normalize(z.department) === normalize(department ?? ''))
    .map((z) => z.city!)

  const submit = f.handleSubmit(async (v) => {
    setError(null)
    // Se abre la pestaña en el clic para que el navegador no la bloquee; luego se le asigna wa.me.
    const tab = window.open('', '_blank')
    try {
      const { acceptTerms, acceptData, saveAddress, ...address } = v
      const order = await storeApi.createOrder({
        lines: t.lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity, unitPrice: l.unitPrice })),
        address,
        couponCode: couponCode ?? undefined,
        acceptTerms,
        acceptData,
      })
      const message = buildWhatsAppMessage(order)
      if (tab) {
        tab.opener = null
        tab.location.href = waLink(message, settings.whatsapp)
      }
      if (saveAddress && user?.role === 'CLIENTE')
        await accountApi.saveAddress({ ...address, label: 'Dirección de envío' }).catch(() => undefined)
      saveLastOrder(order)
      setShipTo({ department: address.department, city: address.city })
      clear()
      qc.invalidateQueries({ queryKey: ['products'] })
      qc.invalidateQueries({ queryKey: ['me'] })
      navigate(`/pedido/${order.code}`, { state: { justCreated: true, whatsappOpened: !!tab } })
    } catch (err) {
      tab?.close()
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        const c = err.response.data as OrderConflict
        applyConflict(c)
        qc.invalidateQueries({ queryKey: ['products'] })
        setError(c.message)
      } else {
        setError(errorMessage(err))
      }
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  })

  if (t.lines.length === 0)
    return (
      <div className="container py-10">
        <Seo title="Hacer pedido" noindex />
        <h1 className="page-title">Hacer pedido</h1>
        <div className="mt-8">
          <EmptyState
            icon={<ShoppingBag className="h-6 w-6" />}
            title="Tu carrito está vacío"
            action={
              <Button asChild>
                <Link to="/tienda">Ir a la tienda</Link>
              </Button>
            }
          >
            Agrega productos para hacer tu pedido por WhatsApp.
          </EmptyState>
        </div>
      </div>
    )

  return (
    <div className="container py-10 pb-28 md:pb-10">
      <Seo title="Hacer pedido" noindex />
      <h1 className="text-5xl leading-none md:text-6xl">Hacer pedido</h1>
      <p className="prose-width mt-3 text-bosque/80">
        No pagas en la web. Registramos tu pedido, lo envías por WhatsApp y ahí te confirmamos disponibilidad,
        total y forma de pago.
      </p>
      {!user && (
        <p className="mt-2 text-sm">
          ¿Tienes cuenta?{' '}
          <Link to="/login" state={{ from: '/pedido' }} className="link">
            Ingresa
          </Link>{' '}
          para usar tus direcciones guardadas.
        </p>
      )}

      <form onSubmit={submit} noValidate className="mt-8 grid gap-10 lg:grid-cols-[1fr_26rem]">
        <div className="space-y-8">
          {error && (
            <Alert tone="error" title="Revisa tu pedido">
              {error}
            </Alert>
          )}

          {!!addresses.data?.length && (
            <fieldset>
              <legend className="mb-2 font-semibold">Tus direcciones</legend>
              <div className="flex flex-wrap gap-2">
                {addresses.data.map((a) => (
                  <Button
                    key={a.id}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const { id: _id, label: _label, ...rest } = a
                      f.reset({
                        ...f.getValues(),
                        ...rest,
                        email: rest.email ?? '',
                        document: rest.document ?? '',
                        neighborhood: rest.neighborhood ?? '',
                        notes: rest.notes ?? '',
                      })
                    }}
                  >
                    {a.label}: {a.address}, {a.city}
                  </Button>
                ))}
              </div>
            </fieldset>
          )}

          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="condensed mb-3 border-b-4 border-bosque pb-2 text-3xl font-extrabold">
              Quién recibe
            </legend>
            <Field label="Nombre y apellido" error={e.fullName?.message} className="sm:col-span-2">
              {(a) => <Input {...a} {...f.register('fullName')} autoComplete="name" />}
            </Field>
            <Field label="Celular (WhatsApp)" error={e.phone?.message}>
              {(a) => (
                <Input
                  {...a}
                  {...f.register('phone')}
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="300 123 4567"
                />
              )}
            </Field>
            <Field label="Correo" hint="Opcional" error={e.email?.message}>
              {(a) => <Input {...a} {...f.register('email')} type="email" autoComplete="email" />}
            </Field>
            <Field label="Cédula" hint="Opcional, si necesitas factura" error={e.document?.message}>
              {(a) => <Input {...a} {...f.register('document')} inputMode="numeric" />}
            </Field>
          </fieldset>

          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="condensed mb-3 border-b-4 border-bosque pb-2 text-3xl font-extrabold">
              Dónde lo enviamos
            </legend>
            <Field label="Departamento" error={e.department?.message}>
              {(a) => (
                <NativeSelect {...a} {...f.register('department')} autoComplete="address-level1">
                  <option value="">Elige el departamento</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </NativeSelect>
              )}
            </Field>
            <Field label="Ciudad o municipio" error={e.city?.message}>
              {(a) => (
                <>
                  <Input {...a} {...f.register('city')} list="cities" autoComplete="address-level2" />
                  <datalist id="cities">
                    {cities.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </>
              )}
            </Field>
            <Field label="Dirección" error={e.address?.message} className="sm:col-span-2">
              {(a) => (
                <Input
                  {...a}
                  {...f.register('address')}
                  autoComplete="street-address"
                  placeholder="Calle 10 # 20-30, apto 301"
                />
              )}
            </Field>
            <Field label="Barrio" hint="Opcional" error={e.neighborhood?.message}>
              {(a) => <Input {...a} {...f.register('neighborhood')} />}
            </Field>
            <Field
              label="Notas para la entrega"
              hint="Opcional"
              error={e.notes?.message}
              className="sm:col-span-2"
            >
              {(a) => (
                <Textarea
                  {...a}
                  {...f.register('notes')}
                  rows={2}
                  placeholder="Horario, portería, referencia…"
                />
              )}
            </Field>
            {user?.role === 'CLIENTE' && (
              <label className="flex items-center gap-3 sm:col-span-2">
                <Controller
                  control={f.control}
                  name="saveAddress"
                  render={({ field }) => (
                    <Checkbox checked={!!field.value} onCheckedChange={(c) => field.onChange(c === true)} />
                  )}
                />
                Guardar esta dirección en mi cuenta
              </label>
            )}
          </fieldset>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <details className="rounded-card border border-line bg-white px-4 py-2" open={t.lines.length <= 3}>
            <summary className="cursor-pointer py-1 font-semibold">Productos del pedido</summary>
            <CartLines lines={t.lines} compact />
          </details>
          <CouponForm />
          <OrderSummary t={t} />
          <div className="space-y-3">
            {(
              [
                [
                  'acceptTerms',
                  <>
                    Acepto los{' '}
                    <Link to="/legal/terminos" target="_blank" className="link">
                      términos y condiciones
                    </Link>
                    .
                  </>,
                ],
                [
                  'acceptData',
                  <>
                    Autorizo el tratamiento de mis datos personales según la{' '}
                    <Link to="/legal/privacidad" target="_blank" className="link">
                      política de datos
                    </Link>{' '}
                    (Ley 1581 de 2012).
                  </>,
                ],
              ] as const
            ).map(([name, label]) => (
              <div key={name}>
                <label className="flex items-start gap-3 text-sm">
                  <Controller
                    control={f.control}
                    name={name}
                    render={({ field }) => (
                      <Checkbox
                        checked={field.value === true}
                        onCheckedChange={(c) => field.onChange(c === true ? true : undefined)}
                        aria-invalid={!!e[name]}
                      />
                    )}
                  />
                  <span>{label}</span>
                </label>
                {e[name] && (
                  <p className="error-text" role="alert">
                    {e[name]?.message}
                  </p>
                )}
              </div>
            ))}
          </div>
          <Button
            type="submit"
            variant="whatsapp"
            size="lg"
            className={cn('w-full')}
            loading={f.formState.isSubmitting}
          >
            <WhatsAppIcon className="h-5 w-5" />
            Enviar pedido por WhatsApp
          </Button>
          <p className="text-sm text-bosque/70">
            Se abre WhatsApp con el mensaje listo. Horario de respuesta: {settings.hours}. Si no confirmas en{' '}
            {settings.reserveHours} horas, el pedido vence y liberamos las unidades.
          </p>
        </aside>
      </form>
    </div>
  )
}
