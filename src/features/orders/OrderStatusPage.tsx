import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { Copy } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import type { z } from 'zod'
import { storeApi } from '@/api/catalog'
import { errorMessage } from '@/api/client'
import { Seo } from '@/components/Seo'
import { Button } from '@/components/ui/button'
import { Alert, toast } from '@/components/ui/feedback'
import { Field, Input } from '@/components/ui/form'
import { WhatsAppIcon } from '@/components/WhatsAppFab'
import { useSettings } from '@/hooks/queries'
import type { PublicOrder } from '@/types'
import { trackSchema } from '@/utils/validation'
import { buildWhatsAppMessage, waLink } from '@/utils/whatsapp'
import { readLastOrder, saveLastOrder } from './lastOrder'
import { OrderDetail, OrderTimeline, StatusBadge } from './OrderView'

/** Busca un pedido con código y celular (sin cuenta). */
function TrackForm({ code, onFound }: { code?: string; onFound: (o: PublicOrder) => void }) {
  const f = useForm<z.input<typeof trackSchema>, unknown, z.output<typeof trackSchema>>({
    resolver: zodResolver(trackSchema),
    defaultValues: { code: code ?? '', phone: '' },
  })
  const track = useMutation({
    mutationFn: (v: z.output<typeof trackSchema>) => storeApi.track(v.code, v.phone),
    onSuccess: onFound,
  })
  return (
    <form onSubmit={f.handleSubmit((v) => track.mutate(v))} noValidate className="max-w-md space-y-4">
      {track.isError && <Alert tone="error">{errorMessage(track.error)}</Alert>}
      <Field
        label="Código del pedido"
        hint="Está en el mensaje de WhatsApp, por ejemplo HD-00123."
        error={f.formState.errors.code?.message}
      >
        {(a) => <Input {...a} {...f.register('code')} className="uppercase" autoComplete="off" />}
      </Field>
      <Field label="Celular con el que pediste" error={f.formState.errors.phone?.message}>
        {(a) => <Input {...a} {...f.register('phone')} inputMode="tel" autoComplete="tel" />}
      </Field>
      <Button type="submit" loading={track.isPending}>
        Ver mi pedido
      </Button>
    </form>
  )
}

export function TrackPage() {
  const navigate = useNavigate()
  return (
    <div className="container py-10">
      <Seo title="Seguir pedido" noindex />
      <h1 className="text-5xl leading-none md:text-6xl">Seguir pedido</h1>
      <p className="prose-width mt-3 text-bosque/80">
        No necesitas cuenta. Usa el código del pedido y el celular que escribiste al pedir.
      </p>
      <div className="mt-8">
        <TrackForm
          onFound={(o) => {
            saveLastOrder(o)
            navigate(`/pedido/${o.code}`)
          }}
        />
      </div>
    </div>
  )
}

export default function OrderStatusRoute() {
  const { codigo = '' } = useParams()
  return <OrderStatusPage key={codigo} codigo={codigo} />
}

function OrderStatusPage({ codigo }: { codigo: string }) {
  const state = useLocation().state as { justCreated?: boolean; whatsappOpened?: boolean } | null
  const { settings } = useSettings()
  const [order, setOrder] = useState<PublicOrder | null>(() => readLastOrder(codigo.toUpperCase()))

  if (!order)
    return (
      <div className="container py-10">
        <Seo title={`Pedido ${codigo}`} noindex />
        <h1 className="text-5xl leading-none md:text-6xl">Pedido {codigo.toUpperCase()}</h1>
        <p className="prose-width mt-3 text-bosque/80">
          Para ver el estado, confirma el celular con el que hiciste el pedido.
        </p>
        <div className="mt-8">
          <TrackForm
            code={codigo.toUpperCase()}
            onFound={(o) => {
              saveLastOrder(o)
              setOrder(o)
            }}
          />
        </div>
      </div>
    )

  const message = buildWhatsAppMessage(order)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message)
      toast.success('Mensaje copiado', 'Pégalo en el chat de WhatsApp de la tienda.')
    } catch {
      toast.error('No pudimos copiar el mensaje', 'Selecciónalo y cópialo manualmente.')
    }
  }
  const pending = order.status === 'ENVIADO_WHATSAPP'

  return (
    <div className="container py-10">
      <Seo title={`Pedido ${order.code}`} noindex />
      {state?.justCreated ? (
        <>
          <p className="font-semibold text-whatsapp">Pedido registrado</p>
          <h1 className="condensed num text-6xl font-black leading-none md:text-[6rem]">{order.code}</h1>
          <p className="prose-width mt-4 text-lg">
            {state.whatsappOpened
              ? 'Abrimos WhatsApp con tu pedido. Envía el mensaje y te escribiremos para confirmar el pago y el envío.'
              : 'Tu navegador no abrió WhatsApp. Usa el botón para abrirlo o copia el mensaje y envíalo al chat de la tienda.'}
          </p>
        </>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-5xl leading-none md:text-6xl">Pedido {order.code}</h1>
          <StatusBadge status={order.status} />
        </div>
      )}

      {pending && (
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild variant="whatsapp" size="lg">
            <a href={waLink(message, settings.whatsapp)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon className="h-5 w-5" />
              {state?.justCreated ? 'Abrir WhatsApp de nuevo' : 'Enviar por WhatsApp'}
            </a>
          </Button>
          <Button variant="outline" size="lg" onClick={copy}>
            <Copy className="h-4 w-4" aria-hidden />
            Copiar mensaje
          </Button>
        </div>
      )}
      {pending && (
        <details className="mt-4 max-w-2xl">
          <summary className="cursor-pointer text-sm font-semibold">Ver el mensaje</summary>
          <pre className="mt-2 whitespace-pre-wrap rounded-card border border-line bg-white p-4 font-sans text-sm">
            {message}
          </pre>
        </details>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-[18rem_1fr]">
        <section aria-labelledby="estado">
          <h2 id="estado" className="mb-4 border-b-4 border-bosque pb-2 text-3xl">
            Qué sigue
          </h2>
          <OrderTimeline order={order} />
        </section>
        <section aria-label="Detalle del pedido">
          <OrderDetail order={order} />
        </section>
      </div>
      <p className="mt-10 text-sm">
        Guarda el código {order.code}. Puedes volver a ver este pedido en{' '}
        <Link to="/seguir-pedido" className="link">
          Seguir pedido
        </Link>
        .
      </p>
    </div>
  )
}
