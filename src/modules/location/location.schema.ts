import { z } from 'zod';

export const createLocationSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
});

export const updateLocationSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').optional(),
  isActive: z.boolean().optional(),
});

export const searchLocationSchema = z.object({
  q: z.string().min(1, 'Termo de busca é obrigatório'),
});

export type CreateLocationInput = z.infer<typeof createLocationSchema>;
export type UpdateLocationInput = z.infer<typeof updateLocationSchema>;
export type SearchLocationInput = z.infer<typeof searchLocationSchema>;
