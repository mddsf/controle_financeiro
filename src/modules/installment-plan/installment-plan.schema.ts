import { z } from 'zod';

export const createInstallmentPlanSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  creditLimit: z.number().positive('Limite deve ser positivo'),
});

export const updateInstallmentPlanSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').optional(),
  creditLimit: z.number().positive('Limite deve ser positivo').optional(),
  isActive: z.boolean().optional(),
});

export type CreateInstallmentPlanInput = z.infer<typeof createInstallmentPlanSchema>;
export type UpdateInstallmentPlanInput = z.infer<typeof updateInstallmentPlanSchema>;
