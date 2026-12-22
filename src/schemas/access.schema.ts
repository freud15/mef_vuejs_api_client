import { z } from 'zod'

export const loginSchema = z.object({
  email: z
    .email({ pattern: z.regexes.html5Email })
    .transform((value) => value.trim().toLowerCase()),
  password: z.string().min(1),
})

export const sessionUserSchema = z.object({
  id: z.uuid(),
  email: z.email({ pattern: z.regexes.html5Email }),
  role: z.string().min(1),
})

export type LoginCredentials = z.infer<typeof loginSchema>
export type SessionUser = z.infer<typeof sessionUserSchema>
