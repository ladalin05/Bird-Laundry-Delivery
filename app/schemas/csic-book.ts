import { z } from 'zod'

export const csicBookSchema = z.object({
    code: z.string().min(1, 'common.validation.required'),
    description: z.string().min(1, 'common.validation.required'),
    status: z.coerce.number().optional(),
})

export type CsicBookFormValues = z.infer<typeof csicBookSchema>
