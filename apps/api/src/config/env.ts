import { z } from 'zod';

export const envSchema = z.object({
  PORT: z.coerce.number().default(3001),
  DATABASE_URL: z.url(),
  RABBITMQ_URL: z.url(),
  JWT_SECRET: z.string().min(32),
  WEB_ORIGIN: z.url().default('http://localhost:3000'),
  // Taxa de deságio ao mês (0.02 = 2% a.m.).
  MONTHLY_DISCOUNT_RATE: z.coerce.number().positive().max(1).default(0.02),
});

export type Env = z.infer<typeof envSchema>;
