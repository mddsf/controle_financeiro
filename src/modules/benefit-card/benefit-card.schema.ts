import { z } from 'zod';

export const createBenefitCardSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  lastFourDigits: z.string().length(4, 'Últimos 4 dígitos deve ter exatamente 4 caracteres'),
  monthlyRecharge: z.number().positive('Recarga mensal deve ser positiva'),
  rechargeDay: z.number().min(1).max(31, 'Dia de recarga inválido'),
  currentBalance: z.number().min(0, 'Saldo não pode ser negativo').optional().default(0),
});

export const updateBenefitCardSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').optional(),
  lastFourDigits: z.string().length(4, 'Últimos 4 dígitos deve ter exatamente 4 caracteres').optional(),
  monthlyRecharge: z.number().positive('Recarga mensal deve ser positiva').optional(),
  rechargeDay: z.number().min(1).max(31, 'Dia de recarga inválido').optional(),
  isActive: z.boolean().optional(),
});

export const manualRechargeSchema = z.object({
  amount: z.number().positive('Valor da recarga deve ser positivo'),
});

export type CreateBenefitCardInput = z.infer<typeof createBenefitCardSchema>;
export type UpdateBenefitCardInput = z.infer<typeof updateBenefitCardSchema>;
export type ManualRechargeInput = z.infer<typeof manualRechargeSchema>;
