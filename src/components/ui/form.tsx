import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import * as LabelPrimitive from '@radix-ui/react-label'
import * as SwitchPrimitive from '@radix-ui/react-switch'
import { Check } from 'lucide-react'
import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react'
import { cn } from '@/utils/cn'

const base =
  'w-full rounded-xl border-[1.5px] border-line bg-white px-4 text-base text-bosque placeholder:text-bosque/40 transition-colors focus-visible:border-cobalto focus-visible:ring-2 focus-visible:ring-cobalto/30 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:bg-menta aria-[invalid=true]:border-alerta'

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...p }, ref) => <input ref={ref} className={cn(base, 'h-12', className)} {...p} />,
)
Input.displayName = 'Input'

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...p }, ref) => (
    <textarea ref={ref} className={cn(base, 'min-h-24 py-3', className)} {...p} />
  ),
)
Textarea.displayName = 'Textarea'

export const NativeSelect = forwardRef<
  HTMLSelectElement,
  InputHTMLAttributes<HTMLSelectElement> & { children: ReactNode }
>(({ className, children, ...p }, ref) => (
  <select
    ref={ref}
    className={cn(
      base,
      'h-12 appearance-none bg-[length:1.2em] bg-[right_1rem_center] bg-no-repeat pr-10',
      className,
    )}
    style={{
      backgroundImage:
        "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230C2B2A' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
    }}
    {...p}
  >
    {children}
  </select>
))
NativeSelect.displayName = 'NativeSelect'

export const Label = ({ className, ...p }: LabelPrimitive.LabelProps) => (
  <LabelPrimitive.Root className={cn('label', className)} {...p} />
)

interface FieldProps {
  label: string
  error?: string
  hint?: string
  children: (a: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode
  className?: string
}

/** Etiqueta + control + mensaje de error accesibles. */
export function Field({ label, error, hint, children, className }: FieldProps) {
  const id = useId()
  const desc = error ? `${id}-err` : hint ? `${id}-hint` : undefined
  return (
    <div className={className}>
      <Label htmlFor={id}>{label}</Label>
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': desc })}
      {error ? (
        <p id={`${id}-err`} className="error-text" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="hint">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export const Checkbox = forwardRef<HTMLButtonElement, CheckboxPrimitive.CheckboxProps>(
  ({ className, ...p }, ref) => (
    <CheckboxPrimitive.Root
      ref={ref}
      className={cn(
        'flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-[1.5px] border-bosque/40 bg-white data-[state=checked]:border-cobalto data-[state=checked]:bg-cobalto',
        className,
      )}
      {...p}
    >
      <CheckboxPrimitive.Indicator>
        <Check className="h-4 w-4 text-white" strokeWidth={3} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  ),
)
Checkbox.displayName = 'Checkbox'

export const Switch = forwardRef<HTMLButtonElement, SwitchPrimitive.SwitchProps>(
  ({ className, ...p }, ref) => (
    <SwitchPrimitive.Root
      ref={ref}
      className={cn(
        'relative h-7 w-12 shrink-0 rounded-full bg-bosque/25 transition-colors data-[state=checked]:bg-cobalto',
        className,
      )}
      {...p}
    >
      <SwitchPrimitive.Thumb className="block h-5 w-5 translate-x-1 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-6" />
    </SwitchPrimitive.Root>
  ),
)
Switch.displayName = 'Switch'
