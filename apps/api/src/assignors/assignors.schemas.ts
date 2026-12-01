import { z } from 'zod';
import { isValidCnpj, onlyDigits } from '../shared/tax-id.js';

export const createAssignorSchema = z.object({
  name: z.string().trim().min(2).max(200),
  cnpj: z.string().transform(onlyDigits).refine(isValidCnpj, 'CNPJ inválido'),
});

export type CreateAssignor = z.infer<typeof createAssignorSchema>;

export const uuidSchema = z.uuid();
