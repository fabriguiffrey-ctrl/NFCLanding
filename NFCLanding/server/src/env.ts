import 'dotenv/config'
import { z } from 'zod'

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1).default('file:./prisma/dev.db'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  JWT_SECRET: z
    .string()
    .min(32)
    .default('dev-only-change-me-please-use-32-chars-minimum'),
  ADMIN_EMAIL: z.email().default('admin@nfc.app'),
  ADMIN_PASSWORD: z.string().min(6).default('admin123'),
  DEMO_EMAIL: z.email().default('demo@nfc.app'),
  DEMO_PASSWORD: z.string().min(4).default('demo'),
  CELSIUS_EMAIL: z.email().default('celsius@nfc.app'),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  console.error('Invalid environment variables:')
  console.error(z.treeifyError(parsed.error))
  process.exit(1)
}

export const env = parsed.data
