import { z } from 'zod'

export const userSchema = z.object({
  npi: z.number().positive(),
  nom: z.string().toUpperCase(),
  prenom: z.string(),
  numeroPiece: z.number().positive(),
  email: z.email({ pattern: z.regexes.html5Email }).optional(),
})

export const updateUserSchema = userSchema.partial()

export const userPageSchema = z.object({
  data: z.array(userSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
})

export type User = z.infer<typeof userSchema>
export type UserUpdate = z.infer<typeof updateUserSchema>
export type UserPage = z.infer<typeof userPageSchema>
