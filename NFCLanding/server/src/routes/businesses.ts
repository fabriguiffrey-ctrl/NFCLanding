import { Router, type Request } from 'express'
import { z } from 'zod'

import { prisma } from '../db.js'
import { loadBusiness, requireAuth } from '../middleware/auth.js'
import { param } from '../lib/params.js'

const businessFields = {
  name: z.string().trim().min(1),
  slug: z
    .string()
    .trim()
    .min(2)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  category: z.string().trim().default(''),
  tagline: z.string().trim().default(''),
  description: z.string().trim().default(''),
  logoEmoji: z.string().trim().default('🏪'),
  brandColor: z.string().trim().default('#4d5bd3'),
  phone: z.string().trim().default(''),
  whatsapp: z.string().trim().default(''),
  instagram: z.string().trim().default(''),
  address: z.string().trim().default(''),
  hours: z.string().trim().default(''),
  reviewUrl: z.string().trim().default(''),
  mapUrl: z.string().trim().default(''),
  plan: z.enum(['START', 'PRO', 'BUSINESS', 'FREE']).default('START'),
  status: z.enum(['ACTIVE', 'PAUSED', 'DISABLED']).default('ACTIVE'),
}

const createBusinessSchema = z.object({
  ...businessFields,
  ownerId: z.string().trim().min(1).optional(),
})

const updateBusinessSchema = z.object(businessFields).partial()

const pointSchema = z.object({
  publicId: z
    .string()
    .trim()
    .min(2)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().trim().min(1),
  type: z.enum(['NFC', 'QR']).default('NFC'),
  location: z.string().trim().default(''),
  active: z.boolean().default(true),
})

const updatePointSchema = pointSchema.partial()

export const businessRouter = Router()

businessRouter.use(requireAuth)

businessRouter.get('/businesses', async (req, res) => {
  const where =
    req.user?.role === 'ADMIN' ? {} : { ownerId: req.user?.id ?? '' }
  const businesses = await prisma.business.findMany({
    where,
    orderBy: { createdAt: 'asc' },
    include: { _count: { select: { points: true, orders: true } } },
  })
  res.json({ businesses })
})

businessRouter.post('/businesses', async (req, res) => {
  const parsed = createBusinessSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid business payload' })
    return
  }

  const ownerId =
    req.user?.role === 'ADMIN' && parsed.data.ownerId
      ? parsed.data.ownerId
      : req.user?.id

  const business = await prisma.business.create({
    data: {
      ...parsed.data,
      ownerId: ownerId as string,
      site: {
        create: {
          config: '{}',
          draft: '{}',
          publishStatus: 'draft',
        },
      },
    },
  })

  res.status(201).json({ business })
})

businessRouter.get(
  '/businesses/:businessId',
  loadBusiness,
  async (req, res) => {
    const business = await prisma.business.findUnique({
      where: { id: param(req, 'businessId') },
      include: {
        points: { orderBy: { createdAt: 'asc' } },
        menuItems: { orderBy: { sortOrder: 'asc' } },
        promos: { orderBy: { createdAt: 'asc' } },
        site: true,
      },
    })
    res.json({ business })
  }
)

businessRouter.patch(
  '/businesses/:businessId',
  loadBusiness,
  async (req, res) => {
    const parsed = updateBusinessSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid business payload' })
      return
    }

    const business = await prisma.business.update({
      where: { id: param(req, 'businessId') },
      data: parsed.data,
    })
    res.json({ business })
  }
)

businessRouter.delete(
  '/businesses/:businessId',
  loadBusiness,
  async (req, res) => {
    if (req.user?.role !== 'ADMIN') {
      res.status(403).json({ error: 'Only admins can delete businesses' })
      return
    }

    await prisma.business.delete({ where: { id: param(req, 'businessId') } })
    res.status(204).send()
  }
)

businessRouter.get(
  '/businesses/:businessId/points',
  loadBusiness,
  async (req, res) => {
    const points = await prisma.point.findMany({
      where: { businessId: param(req, 'businessId') },
      orderBy: { createdAt: 'asc' },
    })
    res.json({ points })
  }
)

businessRouter.post(
  '/businesses/:businessId/points',
  loadBusiness,
  async (req, res) => {
    const parsed = pointSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid point payload' })
      return
    }

    const point = await prisma.point.create({
      data: { ...parsed.data, businessId: param(req, 'businessId') },
    })
    res.status(201).json({ point })
  }
)

async function findPointForUser(req: Request) {
  const point = await prisma.point.findUnique({
    where: { id: param(req, 'pointId') },
    include: { business: { select: { ownerId: true } } },
  })

  if (!point) return { error: 'not_found' as const }
  if (req.user?.role !== 'ADMIN' && point.business.ownerId !== req.user?.id) {
    return { error: 'forbidden' as const }
  }

  return { point }
}

businessRouter.patch('/points/:pointId', async (req, res) => {
  const found = await findPointForUser(req)
  if ('error' in found) {
    res
      .status(found.error === 'not_found' ? 404 : 403)
      .json({ error: 'Point not found' })
    return
  }

  const parsed = updatePointSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid point payload' })
    return
  }

  const point = await prisma.point.update({
    where: { id: found.point.id },
    data: parsed.data,
  })
  res.json({ point })
})

businessRouter.delete('/points/:pointId', async (req, res) => {
  const found = await findPointForUser(req)
  if ('error' in found) {
    res
      .status(found.error === 'not_found' ? 404 : 403)
      .json({ error: 'Point not found' })
    return
  }

  await prisma.point.delete({ where: { id: found.point.id } })
  res.status(204).send()
})
