import dotenv from 'dotenv';
import { z } from 'zod';

// Charger les variables d'env EN PREMIER
dotenv.config();

const envSchema = z.object({
  // Server
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  // Database
  DATABASE_URL: z.string().url(),

  // JWT
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRE: z.string().default('7d'),

  // Optional services
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),

  WAVE_API_URL: z.string().url().optional(),
  WAVE_API_KEY: z.string().optional(),

  TWILIO_ACCOUNT_SID: z.string().optional(),
  TWILIO_AUTH_TOKEN: z.string().optional(),
  TWILIO_PHONE_NUMBER: z.string().optional(),
  SENTRY_DSN: z.string().url().optional(),
  SENTRY_ENVIRONMENT: z.string().default('development'),
  REDIS_URL: z.string().url().default('redis://localhost:6379'),
  REDIS_ENABLED: z.coerce.boolean().default(false),
  REDIS_PASSWORD: z.string().min(1, 'REDIS_PASSWORD cannot be empty if provided').optional(),
});

export type Env = z.infer<typeof envSchema>;

export const env = envSchema.parse(process.env) as Env;