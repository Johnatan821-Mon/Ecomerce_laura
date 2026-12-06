import { AlertCircle, CheckCircle2, Info, Loader2, X } from 'lucide-react'
import { create } from 'zustand'
import * as ToastPrimitive from '@radix-ui/react-toast'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

/* ---------- Spinner / pantalla de carga ---------- */
export const Spinner = ({ className }: { className?: string }) => (
  <Loader2
    className={cn('h-5 w-5 animate-spin text-cobalto', className)}
    aria-label="Cargando"
    role="status"
  />
)

/** Ocupa la pantalla: así el pie de página no aparece y salta cuando llega el contenido. */
export const PageLoader = ({ label = 'Cargando…' }: { label?: string }) => (
  <div
    className="flex min-h-[100svh] flex-col items-center justify-center gap-3 text-bosque/70"
    role="status"
  >
    <Loader2 className="h-8 w-8 animate-spin text-cobalto" aria-hidden />
    <p className="font-semibold">{label}</p>
  </div>
)

export const Skeleton = ({ className }: { className?: string }) => (
  <div className={cn('animate-pulse rounded-xl bg-bosque/10', className)} aria-hidden />
)

/* ---------- Badge ---------- */
const tones = {
  neutral: 'bg-bosque/10 text-bosque',
  menta: 'bg-menta text-bosque',
  capsula: 'bg-capsula text-bosque',
  cobalto: 'bg-cobalto-soft text-cobalto-dark',
  alerta: 'bg-alerta-soft text-alerta',
  oscuro: 'bg-bosque text-white',
} as const
export type BadgeTone = keyof typeof tones

export const Badge = ({
  tone = 'neutral',
  children,
  className,
}: {
  tone?: BadgeTone
  children: ReactNode
  className?: string
}) => (
  <span
    className={cn(
      'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold',
      tones[tone],
      className,
    )}
  >
    {children}
  </span>
)

/* ---------- Estado vacío / error ---------- */
export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon?: ReactNode
  title: string
  children?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center rounded-card border border-dashed border-line bg-white px-6 py-14 text-center">
      {icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-cobalto-soft text-cobalto">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-bold">{title}</h3>
      {children && <p className="mt-2 max-w-md text-bosque/70">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function Alert({
  tone = 'info',
  title,
  children,
  className,
}: {
  tone?: 'info' | 'warn' | 'error' | 'success'
  title?: string
  children: ReactNode
  className?: string
}) {
  const map = {
    info: ['bg-cobalto-soft border-cobalto/30 text-bosque', Info],
    warn: ['bg-capsula-soft border-capsula text-bosque', AlertCircle],
    error: ['bg-alerta-soft border-alerta/40 text-alerta', AlertCircle],
    success: ['bg-menta border-bosque/20 text-bosque', CheckCircle2],
  } as const
  const [cls, Icon] = map[tone]
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('flex gap-3 rounded-xl border p-4', cls, className)}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <div className="text-sm leading-relaxed">
        {title && <p className="font-bold">{title}</p>}
        {children}
      </div>
    </div>
  )
}

/* ---------- Toasts ---------- */
interface ToastItem {
  id: number
  title: string
  description?: string
  tone: 'success' | 'error' | 'info'
}
interface ToastState {
  items: ToastItem[]
  push: (t: Omit<ToastItem, 'id'>) => void
  remove: (id: number) => void
}
let seq = 0
export const useToastStore = create<ToastState>((set) => ({
  items: [],
  push: (t) => set((s) => ({ items: [...s.items, { ...t, id: ++seq }] })),
  remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
}))

export const toast = {
  success: (title: string, description?: string) =>
    useToastStore.getState().push({ title, description, tone: 'success' }),
  error: (title: string, description?: string) =>
    useToastStore.getState().push({ title, description, tone: 'error' }),
  info: (title: string, description?: string) =>
    useToastStore.getState().push({ title, description, tone: 'info' }),
}

export function Toaster() {
  const { items, remove } = useToastStore()
  const icon = { success: CheckCircle2, error: AlertCircle, info: Info }
  const color = { success: 'text-whatsapp-dark', error: 'text-alerta', info: 'text-cobalto' }
  return (
    <ToastPrimitive.Provider swipeDirection="right" duration={5000}>
      {items.map((t) => {
        const Icon = icon[t.tone]
        return (
          <ToastPrimitive.Root
            key={t.id}
            onOpenChange={(o) => !o && remove(t.id)}
            className="flex animate-fade-in items-start gap-3 rounded-xl border border-line bg-white p-4 shadow-xl"
          >
            <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', color[t.tone])} aria-hidden />
            <div className="flex-1">
              <ToastPrimitive.Title className="font-bold">{t.title}</ToastPrimitive.Title>
              {t.description && (
                <ToastPrimitive.Description className="mt-0.5 text-sm text-bosque/70">
                  {t.description}
                </ToastPrimitive.Description>
              )}
            </div>
            <ToastPrimitive.Close
              aria-label="Cerrar aviso"
              className="rounded-md p-1 text-bosque/50 hover:bg-menta"
            >
              <X className="h-4 w-4" />
            </ToastPrimitive.Close>
          </ToastPrimitive.Root>
        )
      })}
      <ToastPrimitive.Viewport className="fixed bottom-4 right-4 z-[100] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 outline-none" />
    </ToastPrimitive.Provider>
  )
}
