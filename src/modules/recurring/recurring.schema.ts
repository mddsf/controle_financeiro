import { z } from 'zod';

export const createRecurringSchema = z.object({
  categoryId: z.string().uuid('ID de categoria inválido'),
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  description: z.string().nullable().optional(),
  amount: z.number().positive('Valor deve ser positivo'),
  dueDay: z.number().min(1).max(31, 'Dia de vencimento inválido'),
  type: z.enum(['SUBSCRIPTION', 'BILL', 'SERVICE']),
});

export const updateRecurringSchema = z.object({
  categoryId: z.string().uuid('ID de categoria inválido').optional(),
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').optional(),
  description: z.string().nullable().optional(),
  amount: z.number().positive('Valor deve ser positivo').optional(),
  dueDay: z.number().min(1).max(31, 'Dia de vencimento inválido').optional(),
  type: z.enum(['SUBSCRIPTION', 'BILL', 'SERVICE']).optional(),
  isActive: z.boolean().optional(),
});

export type CreateRecurringInput = z.infer<typeof createRecurringSchema>;
export type UpdateRecurringInput = z.infer<typeof updateRecurringSchema>;
