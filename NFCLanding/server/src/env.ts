import 'dotenv/config'
import { z } from 'zod'

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  HOST: z.string().min(1).default('127.0.0.1'),
  PORT: z.coerce.number().int().positive().default(4000),
  UPLOAD_DIR: z.string().min(1).default('./uploads'),
  DATABASE_URL: z.string().min(1).default('file:./prisma/dev.db'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  JWT_SECRET: z
    .string()
    .min(32)
    .default('dev-only-change-me-please-use-32-chars-minimum'),
  ADMIN_EMAIL: z.email().default('admin@detoque.app'),
  ADMIN_PASSWORD: z.string().min(6).default('admin123'),
  DEMO_EMAIL: z.email().default('demo@detoque.app'),
  DEMO_PASSWORD: z.string().min(4).default('demo'),
  CELSIUS_EMAIL: z.email().default('celsius@detoque.app'),
  APP_URL: z.string().url().default('http://localhost:5173'),
  API_URL: z.string().url().default('http://localhost:4000'),
  MP_CLIENT_ID: z.string().default(''),
  MP_CLIENT_SECRET: z.string().default(''),
  MP_REDIRECT_URI: z
    .string()
    .url()
    .default('http://localhost:4000/api/payments/mercadopago/callback'),
  MP_WEBHOOK_SECRET: z.string().default(''),
  TOKEN_ENCRYPTION_KEY: z
    .string()
    .min(16)
    .default('dev-only-token-key-change-me'),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  console.error('Invalid environment variables:')
  console.error(z.treeifyError(parsed.error))
  process.exit(1)
}

export const env = parsed.data
