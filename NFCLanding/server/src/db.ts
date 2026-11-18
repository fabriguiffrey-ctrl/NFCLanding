import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

import { env } from './env.js'
import { PrismaClient } from './generated/prisma/client.js'

const adapter = new PrismaBetterSqlite3({ url: env.DATABASE_URL })

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  })

if (env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
