import cors from 'cors'
import express, { type ErrorRequestHandler } from 'express'
import helmet from 'helmet'
import { pinoHttp } from 'pino-http'
import { ZodError } from 'zod'

import { prisma } from './db.js'
import { env } from './env.js'
import { uploadDir } from './lib/uploads.js'
import { authRouter } from './routes/auth.js'
import { cashRouter } from './routes/cash.js'
import { businessRouter } from './routes/businesses.js'
import { feedbackRouter } from './routes/feedback.js'
import { notificationRouter } from './routes/notifications.js'
import { orderRouter } from './routes/orders.js'
import {
  paymentsRouter,
  publicPaymentsRouter,
  webhookRouter,
} from './routes/payments.js'
import { publicRouter } from './routes/public.js'
import { siteRouter } from './routes/site.js'
import { uploadRouter } from './routes/uploads.js'

export const app = express()

app.disable('x-powered-by')
app.use(helmet())
app.use(
  cors({
    origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
    credentials: true,
  })
)
app.use(
  pinoHttp({
    quietReqLogger: true,
    redact: ['req.headers.cookie', 'req.headers.authorization'],
  })
)
app.use('/api/uploads', express.json({ limit: '8mb' }), uploadRouter)
app.use(
  '/api/uploads',
  express.static(uploadDir, {
    index: false,
    maxAge: '7d',
    immutable: true,
  })
)
app.use(express.json({ limit: '100kb' }))

app.get('/api', (_req, res) => {
  res.json({
    service: 'detoque-api',
    version: '0.1.0',
    status: 'ok',
  })
})

app.get('/api/health', async (_req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`
    res.json({
      ok: true,
      service: 'detoque-api',
      database: 'up',
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    next(error)
  }
})

app.use('/api/auth', authRouter)
app.use('/api', publicRouter)
app.use('/api', publicPaymentsRouter)
app.use('/api', webhookRouter)
app.use('/api', businessRouter)
app.use('/api', siteRouter)
app.use('/api', orderRouter)
app.use('/api', feedbackRouter)
app.use('/api', paymentsRouter)
app.use('/api', cashRouter)
app.use('/api', notificationRouter)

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

  const status =
    typeof error === 'object' && error !== null && 'status' in error
      ? Number((error as { status?: unknown }).status)
      : 0

  if (status === 413) {
    res.status(413).json({ error: 'El archivo es demasiado grande' })
    return
  }

  console.error(error)
  res.status(500).json({ error: 'Internal server error' })
}

app.use(errorHandler)
