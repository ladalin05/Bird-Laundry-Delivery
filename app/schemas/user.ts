import { z } from 'zod'

export const userSchema = z.object({
    name: z.string().min(1, 'common.validation.required'),
    email: z.string().email('common.validation.invalidEmail').min(1, 'common.validation.required'),
    password: z.string().min(6, 'user.validation.passwordMin').optional().or(z.literal('')),
    role_id: z.string().min(1, 'common.validation.required'),  // UUID string now
    status: z.coerce.number().optional(),
})

export type UserFormValues = z.infer<typeof userSchema>
