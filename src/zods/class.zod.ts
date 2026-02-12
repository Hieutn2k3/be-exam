import { z } from 'zod'

export const CreateClassZod = z.object({
  name: z.string('name is required')
})
export type CreateClassZodType = z.infer<typeof CreateClassZod>
