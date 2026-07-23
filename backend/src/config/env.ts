import { z } from 'zod';
import 'dotenv/config';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().default('./data/dev.sqlite'),
  JWT_SECRET: z.string().min(1).default('dev-only-insecure-secret'),
  TOKEN_ENCRYPTION_KEY: z.string().default('dev-only-insecure-encryption-key'),
  GARMIN_CONSUMER_KEY: z.string().optional(),
  GARMIN_CONSUMER_SECRET: z.string().optional(),
  GARMIN_CALLBACK_URL: z.string().default('http://localhost:3000/garmin/callback'),
});

export const env = envSchema.parse(process.env);
export const isProduction = env.NODE_ENV === 'production';
