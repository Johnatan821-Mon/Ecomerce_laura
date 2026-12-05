import { delay, http, HttpResponse } from 'msw'
import { API_URL } from '@/utils/constants'
import { categories, goals, products, users } from './data'

const url = (path: string) => `${API_URL}${path}`
let sessionUserId: string | null = null

const session = (id: string) => {
  const { password: _password, ...user } = users.find((u) => u.id === id)!
  return { accessToken: `mock-${id}`, user }
}

export const handlers = [
  http.get(url('/categories'), () => HttpResponse.json(categories)),
  http.get(url('/goals'), () => HttpResponse.json(goals)),
  http.get(url('/products'), async () => {
    await delay(200)
    return HttpResponse.json(products.filter((p) => p.active))
  }),
  http.get(url('/products/:slug'), ({ params }) => {
    const p = products.find((x) => x.slug === params.slug && x.active)
    return p
      ? HttpResponse.json(p)
      : HttpResponse.json({ message: 'No encontramos ese producto.' }, { status: 404 })
  }),

  http.post(url('/auth/login'), async ({ request }) => {
    const { email, password } = (await request.json()) as { email: string; password: string }
    const u = users.find((x) => x.email === email.toLowerCase().trim() && x.password === password)
    if (!u) return HttpResponse.json({ message: 'Correo o contraseña incorrectos.' }, { status: 401 })
    sessionUserId = u.id
    return HttpResponse.json(session(u.id))
  }),
  http.post(url('/auth/refresh'), () =>
    sessionUserId ? HttpResponse.json(session(sessionUserId)) : new HttpResponse(null, { status: 401 }),
  ),
  http.post(url('/auth/logout'), () => {
    sessionUserId = null
    return new HttpResponse(null, { status: 204 })
  }),
]
