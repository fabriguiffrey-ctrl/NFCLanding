import cors from 'cors'
import express, { type ErrorRequestHandler } from 'express'
import helmet from 'helmet'
import { pinoHttp } from 'pino-http'

import { prisma } from './db.js'
import { env } from './env.js'

export const app = express()

app.disable('x-powered-by')
app.use(helmet())
app.use(
  cors({
    origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
    credentials: true,
  })
)
app.use(express.json({ limit: '100kb' }))
app.use(
  pinoHttp({
    quietReqLogger: true,
    redact: ['req.headers.cookie', 'req.headers.authorization'],
  })
)

app.get('/api', (_req, res) => {
  res.json({
    service: 'nfclanding-api',
    version: '0.1.0',
    status: 'ok',
  })
})

app.get('/api/health', async (_req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`
    res.json({
      ok: true,
      service: 'nfclanding-api',
      database: 'up',
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    next(error)
  }
})

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Endpoint not found' })
})

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error(error)
  res.status(500).json({ error: 'Internal server error' })
}

app.use(errorHandler)
