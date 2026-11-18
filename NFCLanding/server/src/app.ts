import cors from 'cors'
import express, { type ErrorRequestHandler } from 'express'
import helmet from 'helmet'
import { pinoHttp } from 'pino-http'
import { ZodError } from 'zod'

import { prisma } from './db.js'
import { env } from './env.js'
import { authRouter } from './routes/auth.js'
import { businessRouter } from './routes/businesses.js'
import { feedbackRouter } from './routes/feedback.js'
import { orderRouter } from './routes/orders.js'
import { publicRouter } from './routes/public.js'
import { siteRouter } from './routes/site.js'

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

app.use('/api/auth', authRouter)
app.use('/api', publicRouter)
app.use('/api', businessRouter)
app.use('/api', siteRouter)
app.use('/api', orderRouter)
app.use('/api', feedbackRouter)

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Endpoint not found' })
})

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({ error: 'Validation failed', issues: error.issues })
    return
  }

  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : ''

  if (code === 'P2002') {
    res.status(409).json({ error: 'A record with that value already exists' })
    return
  }
  if (code === 'P2025') {
    res.status(404).json({ error: 'Record not found' })
    return
  }

  console.error(error)
  res.status(500).json({ error: 'Internal server error' })
}

app.use(errorHandler)
