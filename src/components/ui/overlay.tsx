import * as AccordionPrimitive from '@radix-ui/react-accordion'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import * as PopoverPrimitive from '@radix-ui/react-popover'
import * as TabsPrimitive from '@radix-ui/react-tabs'
import { ChevronDown, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { Button } from './button'

/* ---------- Modal ---------- */
interface ModalProps {
  open: boolean
  onOpenChange: (o: boolean) => void
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg'
}
export function Modal({ open, onOpenChange, title, description, children, footer, size = 'md' }: ModalProps) {
  const w = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl' }[size]
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 animate-fade-in bg-bosque/55 backdrop-blur-sm" />
        <DialogPrimitive.Content
          className={cn(
            'fixed left-1/2 top-1/2 z-50 flex max-h-[90vh] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 animate-fade-in flex-col rounded-card bg-white shadow-2xl',
            w,
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b-4 border-bosque p-5">
            <div>
              <DialogPrimitive.Title className="text-2xl">{title}</DialogPrimitive.Title>
              {description ? (
                <DialogPrimitive.Description className="mt-1 text-sm text-bosque/70">
                  {description}
                </DialogPrimitive.Description>
              ) : (
                <DialogPrimitive.Description className="sr-only">{title}</DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close aria-label="Cerrar" className="rounded-full p-2 hover:bg-menta">
              <X className="h-5 w-5" />
            </DialogPrimitive.Close>
          </div>
          <div className="overflow-y-auto p-5">{children}</div>
          {footer && (
            <div className="flex flex-wrap justify-end gap-3 border-t border-line p-4">{footer}</div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

/** Panel lateral derecho: carrito, filtros en móvil, menú. Radix atrapa el foco y cierra con Escape. */
export function Drawer({
  open,
  onOpenChange,
  title,
  children,
  footer,
  width = 'md',
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  title: string
  children: ReactNode
  footer?: ReactNode
  width?: 'sm' | 'md'
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 animate-fade-in bg-bosque/55" />
        <DialogPrimitive.Content
          className={cn(
            'fixed right-0 top-0 z-50 flex h-full animate-slide-in flex-col bg-papel shadow-2xl',
            width === 'sm' ? 'w-[min(22rem,100vw)]' : 'w-[min(28rem,100vw)]',
          )}
        >
          <div className="flex items-center justify-between border-b-4 border-bosque px-5 py-4">
            <DialogPrimitive.Title className="text-2xl">{title}</DialogPrimitive.Title>
            <DialogPrimitive.Close aria-label="Cerrar" className="rounded-full p-2 hover:bg-menta">
              <X className="h-5 w-5" />
            </DialogPrimitive.Close>
          </div>
          <DialogPrimitive.Description className="sr-only">{title}</DialogPrimitive.Description>
          <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
          {footer && <div className="border-t border-line bg-white px-5 py-4">{footer}</div>}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

/** Confirmación accesible (reemplaza el confirm() del navegador). */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  cancelLabel = 'Cancelar',
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  title: string
  description: string
  confirmLabel: string
  onConfirm: () => void
  cancelLabel?: string
}) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      size="sm"
      footer={
        <>
          <DialogPrimitive.Close asChild>
            <Button variant="outline" size="sm">
              {cancelLabel}
            </Button>
          </DialogPrimitive.Close>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              onConfirm()
              onOpenChange(false)
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-bosque/80">{description}</p>
    </Modal>
  )
}

/* ---------- Popover ---------- */
export const Popover = PopoverPrimitive.Root
export const PopoverTrigger = PopoverPrimitive.Trigger
export function PopoverContent({
  className,
  children,
  align = 'start',
}: {
  className?: string
  children: ReactNode
  align?: 'start' | 'center' | 'end'
}) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        align={align}
        sideOffset={8}
        className={cn(
          'z-50 animate-fade-in rounded-card border border-line bg-white p-4 shadow-xl',
          className,
        )}
      >
        {children}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  )
}

/* ---------- Tabs ---------- */
export const Tabs = TabsPrimitive.Root
export const TabsContent = TabsPrimitive.Content
export function TabsList({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <TabsPrimitive.List className={cn('flex flex-wrap gap-x-6 border-b border-line', className)}>
      {children}
    </TabsPrimitive.List>
  )
}
export function TabsTrigger({
  value,
  children,
  className,
}: {
  value: string
  children: ReactNode
  className?: string
}) {
  return (
    <TabsPrimitive.Trigger
      value={value}
      className={cn(
        '-mb-px border-b-4 border-transparent py-3 font-semibold text-bosque/70 transition-colors hover:text-bosque data-[state=active]:border-bosque data-[state=active]:text-bosque',
        className,
      )}
    >
      {children}
    </TabsPrimitive.Trigger>
  )
}

/* ---------- Acordeón ---------- */
export function Accordion({ items }: { items: { q: string; a: ReactNode }[] }) {
  return (
    <AccordionPrimitive.Root
      type="single"
      collapsible
      className="divide-y divide-line rounded-card border border-line bg-white"
    >
      {items.map((it, i) => (
        <AccordionPrimitive.Item key={i} value={`i${i}`}>
          <AccordionPrimitive.Header>
            <AccordionPrimitive.Trigger className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-bold">
              {it.q}
              <ChevronDown
                className="h-5 w-5 shrink-0 transition-transform group-data-[state=open]:rotate-180"
                aria-hidden
              />
            </AccordionPrimitive.Trigger>
          </AccordionPrimitive.Header>
          <AccordionPrimitive.Content className="px-5 pb-5 text-bosque/80">{it.a}</AccordionPrimitive.Content>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  )
}
