import { z } from 'zod';

export const createAccountSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  bank: z.string().nullable().optional(),
  accountType: z.enum(['CHECKING', 'SAVINGS', 'INVESTMENT', 'CASH']),
  balance: z.number().optional().default(0),
});

export const updateAccountSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').optional(),
  bank: z.string().nullable().optional(),
  accountType: z.enum(['CHECKING', 'SAVINGS', 'INVESTMENT', 'CASH']).optional(),
  isActive: z.boolean().optional(),
});

export const adjustBalanceSchema = z.object({
  balance: z.number(),
  description: z.string().optional(),
});

export type CreateAccountInput = z.infer<typeof createAccountSchema>;
export type UpdateAccountInput = z.infer<typeof updateAccountSchema>;
export type AdjustBalanceInput = z.infer<typeof adjustBalanceSchema>;
