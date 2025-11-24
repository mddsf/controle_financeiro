import { z } from 'zod';

export const createCreditCardSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  lastFourDigits: z.string().length(4, 'Últimos 4 dígitos deve ter exatamente 4 caracteres'),
  creditLimit: z.number().positive('Limite deve ser positivo'),
  closingDay: z.number().min(1).max(31, 'Dia de fechamento inválido'),
  dueDay: z.number().min(1).max(31, 'Dia de vencimento inválido'),
  bestPurchaseDay: z.number().min(1).max(31).optional(),
});

export const updateCreditCardSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').optional(),
  lastFourDigits: z.string().length(4, 'Últimos 4 dígitos deve ter exatamente 4 caracteres').optional(),
  creditLimit: z.number().positive('Limite deve ser positivo').optional(),
  closingDay: z.number().min(1).max(31, 'Dia de fechamento inválido').optional(),
  dueDay: z.number().min(1).max(31, 'Dia de vencimento inválido').optional(),
  bestPurchaseDay: z.number().min(1).max(31).optional(),
  isActive: z.boolean().optional(),
});

export type CreateCreditCardInput = z.infer<typeof createCreditCardSchema>;
export type UpdateCreditCardInput = z.infer<typeof updateCreditCardSchema>;
