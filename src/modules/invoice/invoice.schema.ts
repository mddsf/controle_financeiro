import { z } from 'zod';

export const payInvoiceSchema = z.object({
  amount: z.number().positive('Valor deve ser positivo'),
  paymentMethod: z.string().min(1, 'Método de pagamento é obrigatório'),
});

export type PayInvoiceInput = z.infer<typeof payInvoiceSchema>;
