import { z } from 'zod'

/** Esquemas compartidos entre formularios y API (plan §6). */

export const phoneCO = z
  .string()
  .transform((v) => v.replace(/\D/g, '').replace(/^57(?=\d{10}$)/, ''))
  .refine((v) => /^3\d{9}$/.test(v), 'Escribe un celular de 10 dígitos que empiece por 3.')

const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal(''))

export const addressSchema = z.object({
  fullName: z.string().trim().min(3, 'Escribe tu nombre y apellido.').max(80),
  phone: phoneCO,
  email: z
    .string()
    .trim()
    .email('Revisa el correo: debe tener la forma nombre@dominio.com.')
    .optional()
    .or(z.literal('')),
  document: z
    .string()
    .trim()
    .regex(/^\d{5,10}$/, 'La cédula lleva entre 5 y 10 números, sin puntos.')
    .optional()
    .or(z.literal('')),
  department: z.string().min(1, 'Elige el departamento.'),
  city: z.string().trim().min(2, 'Escribe la ciudad o municipio.').max(60),
  address: z.string().trim().min(6, 'Escribe la dirección completa, por ejemplo Calle 10 # 20-30.').max(120),
  neighborhood: optionalText(60),
  notes: optionalText(240),
})

export const checkoutSchema = addressSchema.extend({
  acceptTerms: z.literal(true, { error: 'Acepta los términos para enviar el pedido.' }),
  acceptData: z.literal(true, { error: 'Autoriza el tratamiento de datos para registrar el pedido.' }),
  saveAddress: z.boolean().optional(),
})

export const loginSchema = z.object({
  email: z.string().trim().email('Escribe un correo válido.'),
  password: z.string().min(1, 'Escribe tu contraseña.'),
})

export const passwordRule = z
  .string()
  .min(8, 'La contraseña necesita al menos 8 caracteres.')
  .regex(/\d/, 'Incluye al menos un número.')
  .regex(/[a-zA-Z]/, 'Incluye al menos una letra.')

export const registerSchema = z
  .object({
    name: z.string().trim().min(3, 'Escribe tu nombre y apellido.').max(80),
    email: z.string().trim().email('Escribe un correo válido.'),
    phone: phoneCO.optional().or(z.literal('')),
    password: passwordRule,
    confirm: z.string(),
    acceptData: z.literal(true, { error: 'Autoriza el tratamiento de datos para crear la cuenta.' }),
  })
  .refine((v) => v.password === v.confirm, { message: 'Las contraseñas no coinciden.', path: ['confirm'] })

export const forgotSchema = z.object({ email: z.string().trim().email('Escribe un correo válido.') })

export const resetSchema = z
  .object({ password: passwordRule.max(64, 'Máximo 64 caracteres.'), confirm: z.string() })
  .refine((v) => v.password === v.confirm, { message: 'Las contraseñas no coinciden.', path: ['confirm'] })

export const trackSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^HD-\d{5}$/, 'El código tiene la forma HD-00123.'),
  phone: phoneCO,
})
