import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useLocation } from 'react-router-dom'
import type { z } from 'zod'
import { authApi } from '@/api/auth'
import { errorMessage } from '@/api/client'
import { Seo } from '@/components/Seo'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/feedback'
import { Checkbox, Field, Input } from '@/components/ui/form'
import { homeFor, useAuthActions } from '@/hooks/useAuthActions'
import { useAuth } from '@/store/auth'
import { forgotSchema, loginSchema, registerSchema, resetSchema } from '@/utils/validation'

function AuthShell({
  title,
  intro,
  children,
  footer,
}: {
  title: string
  intro: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div className="container flex justify-center py-14">
      <Seo title={title} noindex />
      <div className="w-full max-w-md">
        <h1 className="page-title">{title}</h1>
        <p className="mt-2 text-bosque/75">{intro}</p>
        <div className="mt-8">{children}</div>
        <div className="mt-8 border-t border-line pt-5 text-sm">{footer}</div>
      </div>
    </div>
  )
}

/**
 * Cuenta de administrador de prueba (frontend/.env.development). Solo existe en `npm run dev`: en una
 * compilación de producción import.meta.env.DEV es false y la tarjeta no se incluye.
 */
const DEMO_ADMIN =
  import.meta.env.DEV && import.meta.env.VITE_DEMO_ADMIN_EMAIL && import.meta.env.VITE_DEMO_ADMIN_PASSWORD
    ? {
        email: import.meta.env.VITE_DEMO_ADMIN_EMAIL as string,
        password: import.meta.env.VITE_DEMO_ADMIN_PASSWORD as string,
      }
    : null

function DemoAdminCard({ onUse }: { onUse: (email: string, password: string) => void }) {
  if (!DEMO_ADMIN) return null
  return (
    <section
      aria-label="Cuenta de administrador de prueba"
      className="mb-6 rounded-card border border-dashed border-cobalto/40 bg-cobalto-soft p-4 text-sm"
    >
      <p className="font-bold text-cobalto-dark">Cuenta de administrador de prueba</p>
      <p className="mt-0.5 text-xs text-bosque/70">Solo se ve en desarrollo.</p>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        <dt className="text-bosque/70">Correo</dt>
        <dd className="num break-all font-semibold">{DEMO_ADMIN.email}</dd>
        <dt className="text-bosque/70">Contraseña</dt>
        <dd className="num font-semibold">{DEMO_ADMIN.password}</dd>
      </dl>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="mt-3 w-full"
        onClick={() => onUse(DEMO_ADMIN.email, DEMO_ADMIN.password)}
      >
        Usar estos datos
      </Button>
    </section>
  )
}

const useFrom = () => (useLocation().state as { from?: string } | null)?.from

export function LoginPage() {
  const from = useFrom()
  const { user } = useAuth()
  const { signedIn } = useAuthActions()
  const [error, setError] = useState<string | null>(null)
  const f = useForm<z.input<typeof loginSchema>>({ resolver: zodResolver(loginSchema) })
  if (user) return <Navigate to={homeFor({ user, accessToken: '' })} replace />

  const submit = f.handleSubmit(async (v) => {
    setError(null)
    try {
      await signedIn(await authApi.login(v.email, v.password), from)
    } catch (e) {
      setError(errorMessage(e))
    }
  })

  return (
    <AuthShell
      title="Ingresar"
      intro="Para ver tus pedidos y usar tus direcciones guardadas. No necesitas cuenta para comprar."
      footer={
        <p>
          ¿No tienes cuenta?{' '}
          <Link to="/registro" state={{ from }} className="link">
            Crear cuenta
          </Link>
        </p>
      }
    >
      <DemoAdminCard
        onUse={(email, password) => {
          f.setValue('email', email, { shouldValidate: true })
          f.setValue('password', password, { shouldValidate: true })
        }}
      />
      <form onSubmit={submit} noValidate className="space-y-4">
        {error && <Alert tone="error">{error}</Alert>}
        <Field label="Correo" error={f.formState.errors.email?.message}>
          {(a) => <Input {...a} {...f.register('email')} type="email" autoComplete="email" />}
        </Field>
        <Field label="Contraseña" error={f.formState.errors.password?.message}>
          {(a) => (
            <Input {...a} {...f.register('password')} type="password" autoComplete="current-password" />
          )}
        </Field>
        <Link to="/recuperar" className="link block text-sm">
          Olvidé mi contraseña
        </Link>
        <Button type="submit" className="w-full" loading={f.formState.isSubmitting}>
          Ingresar
        </Button>
      </form>
    </AuthShell>
  )
}

export function RegisterPage() {
  const from = useFrom()
  const { user } = useAuth()
  const { signedIn } = useAuthActions()
  const [error, setError] = useState<string | null>(null)
  const f = useForm<z.input<typeof registerSchema>, unknown, z.output<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
  })
  const e = f.formState.errors
  if (user) return <Navigate to={homeFor({ user, accessToken: '' })} replace />

  const submit = f.handleSubmit(async (v) => {
    setError(null)
    try {
      await signedIn(
        await authApi.register({
          name: v.name,
          email: v.email,
          phone: v.phone || undefined,
          password: v.password,
        }),
        from,
      )
    } catch (err) {
      setError(errorMessage(err))
    }
  })

  return (
    <AuthShell
      title="Crear cuenta"
      intro="Guarda tus direcciones, sigue tus pedidos y repite una compra con un clic."
      footer={
        <p>
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" state={{ from }} className="link">
            Ingresar
          </Link>
        </p>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {error && <Alert tone="error">{error}</Alert>}
        <Field label="Nombre y apellido" error={e.name?.message}>
          {(a) => <Input {...a} {...f.register('name')} autoComplete="name" />}
        </Field>
        <Field label="Correo" error={e.email?.message}>
          {(a) => <Input {...a} {...f.register('email')} type="email" autoComplete="email" />}
        </Field>
        <Field
          label="Celular"
          hint="Opcional. Lo usamos para prellenar tus pedidos."
          error={e.phone?.message}
        >
          {(a) => <Input {...a} {...f.register('phone')} inputMode="tel" autoComplete="tel" />}
        </Field>
        <Field
          label="Contraseña"
          hint="Mínimo 8 caracteres, con letras y números."
          error={e.password?.message}
        >
          {(a) => <Input {...a} {...f.register('password')} type="password" autoComplete="new-password" />}
        </Field>
        <Field label="Repite la contraseña" error={e.confirm?.message}>
          {(a) => <Input {...a} {...f.register('confirm')} type="password" autoComplete="new-password" />}
        </Field>
        <div>
          <label className="flex items-start gap-3">
            <Checkbox
              onCheckedChange={(v) =>
                f.setValue('acceptData', v === true ? true : (undefined as never), { shouldValidate: true })
              }
              aria-invalid={!!e.acceptData}
            />
            <span className="text-sm">
              Autorizo el tratamiento de mis datos según la{' '}
              <Link to="/legal/privacidad" className="link" target="_blank">
                política de datos
              </Link>
              .
            </span>
          </label>
          {e.acceptData && (
            <p className="error-text" role="alert">
              {e.acceptData.message}
            </p>
          )}
        </div>
        <Button type="submit" className="w-full" loading={f.formState.isSubmitting}>
          Crear cuenta
        </Button>
      </form>
    </AuthShell>
  )
}

export function RecoverPage() {
  const [sent, setSent] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const f = useForm<z.input<typeof forgotSchema>>({ resolver: zodResolver(forgotSchema) })
  const submit = f.handleSubmit(async (v) => {
    setError(null)
    try {
      await authApi.forgot(v.email)
      setSent(v.email)
    } catch (e) {
      setError(errorMessage(e))
    }
  })
  return (
    <AuthShell
      title="Recuperar contraseña"
      intro="Te enviamos un enlace para crear una contraseña nueva."
      footer={
        <Link to="/login" className="link">
          Volver a ingresar
        </Link>
      }
    >
      {sent ? (
        <Alert tone="success" title="Revisa tu correo">
          Si {sent} tiene una cuenta, en unos minutos llega el enlace. Revisa también la carpeta de spam.
        </Alert>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          {error && <Alert tone="error">{error}</Alert>}
          <Field label="Correo" error={f.formState.errors.email?.message}>
            {(a) => <Input {...a} {...f.register('email')} type="email" autoComplete="email" />}
          </Field>
          <Button type="submit" className="w-full" loading={f.formState.isSubmitting}>
            Enviar enlace
          </Button>
        </form>
      )}
    </AuthShell>
  )
}

/**
 * Llega desde el enlace del correo: `/restablecer#token=…`. El token va en el fragmento para que no quede en
 * los registros del servidor ni en el Referer; al leerlo se quita de la barra de direcciones.
 */
const tokenFromHash = () => new URLSearchParams(window.location.hash.slice(1)).get('token') ?? ''

export function ResetPage() {
  const [token] = useState(tokenFromHash)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const f = useForm<z.input<typeof resetSchema>>({ resolver: zodResolver(resetSchema) })
  const e = f.formState.errors

  useEffect(() => {
    if (window.location.hash) window.history.replaceState(window.history.state, '', window.location.pathname)
  }, [])

  const submit = f.handleSubmit(async (v) => {
    setError(null)
    try {
      await authApi.reset(token, v.password)
      setDone(true)
    } catch (err) {
      setError(errorMessage(err))
    }
  })

  return (
    <AuthShell
      title="Crear contraseña nueva"
      intro="Al guardarla se cierran las sesiones abiertas en otros dispositivos."
      footer={
        <Link to="/recuperar" className="link">
          Pedir otro enlace
        </Link>
      }
    >
      {done ? (
        <Alert tone="success" title="Contraseña cambiada">
          Ya puedes{' '}
          <Link to="/login" className="link">
            ingresar con tu contraseña nueva
          </Link>
          .
        </Alert>
      ) : !token ? (
        <Alert tone="error" title="Falta el enlace">
          Abre el enlace completo que te llegó al correo, o pide uno nuevo.
        </Alert>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          {error && <Alert tone="error">{error}</Alert>}
          <Field
            label="Contraseña nueva"
            hint="Mínimo 8 caracteres, con letras y números."
            error={e.password?.message}
          >
            {(a) => <Input {...a} {...f.register('password')} type="password" autoComplete="new-password" />}
          </Field>
          <Field label="Repite la contraseña" error={e.confirm?.message}>
            {(a) => <Input {...a} {...f.register('confirm')} type="password" autoComplete="new-password" />}
          </Field>
          <Button type="submit" className="w-full" loading={f.formState.isSubmitting}>
            Guardar contraseña
          </Button>
        </form>
      )}
    </AuthShell>
  )
}
