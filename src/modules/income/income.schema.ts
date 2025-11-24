import { z } from 'zod';

export const createIncomeSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  amount: z.number().positive('Valor deve ser positivo'),
  type: z.enum(['MONTHLY_FIXED', 'SPORADIC']),
  dayOfMonth: z.number().min(1).max(31).nullable().optional(),
  date: z.string().datetime().nullable().optional(),
  description: z.string().nullable().optional(),
}).refine((data) => {
  if (data.type === 'MONTHLY_FIXED' && !data.dayOfMonth) {
    return false;
  }
  if (data.type === 'SPORADIC' && !data.date) {
    return false;
  }
  return true;
}, {
  message: 'Para receitas mensais fixas, informe o dia do mês. Para receitas esporádicas, informe a data.',
});

export const updateIncomeSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').optional(),
  amount: z.number().positive('Valor deve ser positivo').optional(),
  type: z.enum(['MONTHLY_FIXED', 'SPORADIC']).optional(),
  dayOfMonth: z.number().min(1).max(31).nullable().optional(),
  date: z.string().datetime().nullable().optional(),
  description: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
});

export type CreateIncomeInput = z.infer<typeof createIncomeSchema>;
export type UpdateIncomeInput = z.infer<typeof updateIncomeSchema>;
