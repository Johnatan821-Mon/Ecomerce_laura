import { HttpResponse } from 'msw'
import { API_URL } from '@/utils/constants'
import { db } from './db'
import type { MockUser } from './data'

export const url = (path: string) => `${API_URL}${path}`

export const fail = (status: number, message: string, extra?: object) =>
  HttpResponse.json({ message, ...extra }, { status })

/** Usuario del token `Bearer mock-<id>`. */
export function userFrom(request: Request): MockUser | undefined {
  const token = request.headers.get('Authorization')?.replace('Bearer ', '')
  const id = token?.startsWith('mock-') ? token.slice(5) : undefined
  return db.users.find((u) => u.id === id && u.active)
}

export const sessionOf = (u: MockUser) => {
  const { password: _p, active: _a, createdAt: _c, ...user } = u
  return { accessToken: `mock-${u.id}`, user }
}

export const isStaff = (u?: MockUser) => u?.role === 'ADMIN' || u?.role === 'VENDEDOR'
