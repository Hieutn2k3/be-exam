import { z } from 'zod'
import { UserRole } from '~/enums/users.enum'

export const UserZod = z.object({
  name: z.string('Name is required').min(2, 'Name is required and must be at least 2 characters'),
  email: z.string('Email is required').email('Email is required and must be valid'),
  password: z.string('Password is required').min(6, 'Password is required and must be at least 6 characters'),
  role: z.enum([...Object.values(UserRole)], {
    message: `Role must be one of: ${Object.values(UserRole).join(', ')}`
  }),
  avatar: z.string().optional(),
  refreshToken: z.string().optional(),
  createdAt: z.date().optional()
})

export type UserZodType = z.infer<typeof UserZod>
