import { sessionUserSchema, type LoginCredentials, type SessionUser } from '@/schemas/access.schema'
import { request } from './http'

export async function login(credentials: LoginCredentials): Promise<void> {
  await request<void>('/auth/login', {
    method: 'POST',
    body: credentials,
  })
}

export async function getCurrentUser(): Promise<SessionUser> {
  const payload = await request<unknown>('/auth/me')

  return sessionUserSchema.parse(payload)
}

export async function logout(): Promise<void> {
  await request<void>('/auth/logout', {
    method: 'POST',
  })
}
