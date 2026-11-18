import { app } from './app.js'
import { prisma } from './db.js'
import { env } from './env.js'

const server = app.listen(env.PORT, () => {
  console.log(`NFC Landing API listening on http://localhost:${env.PORT}`)
})

async function shutdown(signal: string) {
  console.log(`Received ${signal}, shutting down...`)
  server.close(async () => {
    await prisma.$disconnect()
    process.exit(0)
  })
}

process.on('SIGINT', () => void shutdown('SIGINT'))
process.on('SIGTERM', () => void shutdown('SIGTERM'))
