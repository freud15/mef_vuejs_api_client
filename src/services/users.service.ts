import {
  userPageSchema,
  userSchema,
  type User,
  type UserPage,
  type UserUpdate,
} from '@/schemas/users.schema'
import { request } from './http'

interface UserListQuery {
  page: number
  limit: number
}

export async function listUsers(query: UserListQuery): Promise<UserPage> {
  const params = new URLSearchParams({
    page: String(query.page),
    limit: String(query.limit),
  })

  const payload = await request<unknown>(`/users?${params.toString()}`)

  return userPageSchema.parse(payload)
}

export async function getUserByNpi(npi: string): Promise<User> {
  const payload = await request<unknown>(`/users/${encodeURIComponent(npi)}`)

  return userSchema.parse(payload)
}

export async function createUser(input: User): Promise<User> {
  const payload = await request<unknown>('/users', {
    method: 'POST',
    body: input,
  })

  return userSchema.parse(payload)
}

export async function updateUser(npi: number, input: UserUpdate): Promise<User> {
  const payload = await request<unknown>(`/users/${encodeURIComponent(npi)}`, {
    method: 'PATCH',
    body: input,
  })

  return userSchema.parse(payload)
}

export async function deleteUser(npi: number): Promise<void> {
  await request<void>(`/users/${encodeURIComponent(npi)}`, {
    method: 'DELETE',
  })
}
