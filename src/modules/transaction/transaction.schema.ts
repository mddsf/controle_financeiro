import { z } from 'zod';

export const createTransactionSchema = z.object({
  categoryId: z.string().uuid('ID de categoria inválido'),
  locationId: z.string().uuid('ID de local inválido').nullable().optional(),
  locationName: z.string().min(1).nullable().optional(),

  accountId: z.string().uuid('ID de conta inválido').nullable().optional(),
  creditCardId: z.string().uuid('ID de cartão de crédito inválido').nullable().optional(),
  benefitCardId: z.string().uuid('ID de cartão de benefícios inválido').nullable().optional(),
  installmentPlanId: z.string().uuid('ID de crediário inválido').nullable().optional(),

  type: z.enum(['EXPENSE', 'INCOME', 'TRANSFER', 'THIRD_PARTY']),
  paymentMethod: z.enum(['DEBIT', 'CREDIT', 'BENEFIT', 'PIX', 'CASH', 'DOC_TED', 'INSTALLMENT_PLAN', 'BOLETO']),
  amount: z.number().positive('Valor deve ser positivo'),
  description: z.string().min(1, 'Descrição é obrigatória'),
  notes: z.string().nullable().optional(),
  transactionDate: z.string().datetime('Data inválida'),
  transactionTime: z.string().datetime('Hora inválida').nullable().optional(),

  isThirdPartyTransfer: z.boolean().optional().default(false),
  thirdPartyName: z.string().nullable().optional(),
  thirdPartyPhone: z.string().nullable().optional(),
}).refine((data) => {
  // Validate that at least one payment source is provided
  const sources = [data.accountId, data.creditCardId, data.benefitCardId, data.installmentPlanId];
  const providedSources = sources.filter(Boolean);
  return providedSources.length === 1;
}, {
  message: 'Exatamente uma fonte de pagamento deve ser informada (conta, cartão de crédito, cartão de benefícios ou crediário)',
}).refine((data) => {
  // Validate third party fields
  if (data.isThirdPartyTransfer && !data.thirdPartyName) {
    return false;
  }
  return true;
}, {
  message: 'Nome do terceiro é obrigatório para transferências a terceiros',
});

export const updateTransactionSchema = z.object({
  categoryId: z.string().uuid('ID de categoria inválido').optional(),
  locationId: z.string().uuid('ID de local inválido').nullable().optional(),

  amount: z.number().positive('Valor deve ser positivo').optional(),
  description: z.string().min(1, 'Descrição é obrigatória').optional(),
  notes: z.string().nullable().optional(),
  transactionDate: z.string().datetime('Data inválida').optional(),
  transactionTime: z.string().datetime('Hora inválida').nullable().optional(),

  thirdPartyName: z.string().nullable().optional(),
  thirdPartyPhone: z.string().nullable().optional(),
});

export const listTransactionsSchema = z.object({
  page: z.coerce.number().min(1).optional().default(1),
  limit: z.coerce.number().min(1).max(100).optional().default(20),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  categoryId: z.string().uuid().optional(),
  paymentMethod: z.enum(['DEBIT', 'CREDIT', 'BENEFIT', 'PIX', 'CASH', 'DOC_TED', 'INSTALLMENT_PLAN', 'BOLETO']).optional(),
  type: z.enum(['EXPENSE', 'INCOME', 'TRANSFER', 'THIRD_PARTY']).optional(),
});

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
export type ListTransactionsInput = z.infer<typeof listTransactionsSchema>;
