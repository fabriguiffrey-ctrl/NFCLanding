import { app } from './app.js'
import { prisma } from './db.js'
import { env } from './env.js'

const server = app.listen(env.PORT, env.HOST, () => {
  console.log(`DETOQUE API listening on http://${env.HOST}:${env.PORT}`)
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
