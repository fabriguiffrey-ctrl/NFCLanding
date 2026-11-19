import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { compare } from 'bcryptjs'
import { z } from 'zod'

import { prisma } from '../db.js'
import { signToken } from '../lib/auth.js'
import { requireAuth } from '../middleware/auth.js'

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
})

const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
})

export const authRouter = Router()

function businessForUser(userId: string) {
  return prisma.business.findUnique({
    where: { ownerId: userId },
    select: { id: true, slug: true, name: true },
  })
}

authRouter.post('/login', loginLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid credentials payload' })
    return
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  })

  if (!user || user.status !== 'ACTIVE') {
    res.status(401).json({ error: 'Invalid email or password' })
    return
  }

  const valid = await compare(parsed.data.password, user.passwordHash)
  if (!valid) {
    res.status(401).json({ error: 'Invalid email or password' })
    return
  }

  const token = await signToken({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  })

  const business = await businessForUser(user.id)

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    business,
  })
})

authRouter.get('/me', requireAuth, async (req, res) => {
  const user = req.user
  const business = user ? await businessForUser(user.id) : null

  res.json({ user, business })
})
