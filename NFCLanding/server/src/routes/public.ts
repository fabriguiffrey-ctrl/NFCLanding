import { Router } from 'express'
import { z } from 'zod'

import { prisma } from '../db.js'
import { ORDER_STATUSES } from './orders.js'
import { param } from '../lib/params.js'

const eventSchema = z.object({
  type: z.string().trim().min(1).max(40),
  pointId: z.string().trim().min(1).optional(),
  source: z.string().trim().max(40).default('direct'),
  device: z.string().trim().max(40).default('unknown'),
  meta: z.record(z.string(), z.unknown()).optional(),
})

const orderSchema = z.object({
  items: z
    .array(
      z.object({
        menuItemId: z.string().trim().min(1),
        qty: z.number().int().min(1).max(99),
      })
    )
    .min(1),
  fulfillment: z.enum(['pickup', 'delivery']).default('pickup'),
  pointId: z.string().trim().min(1).optional(),
  customerName: z.string().trim().max(120).default(''),
  customerPhone: z.string().trim().max(40).default(''),
  address: z.string().trim().max(200).default(''),
  note: z.string().trim().max(300).default(''),
})

const feedbackSchema = z.object({
  rating: z.number().int().min(1).max(5),
  name: z.string().trim().max(80).default(''),
  message: z.string().trim().max(1000).default(''),
  pointId: z.string().trim().min(1).optional(),
})

const DEFAULT_STATUS_MESSAGE =
  'Recibimos tu pedido. En breve comenzamos a prepararlo.'

export const publicRouter = Router()

publicRouter.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store')
  next()
})

function parsePriceToCents(price: string) {
  const digits = price.replace(/[^\d]/g, '')
  return digits ? Number.parseInt(digits, 10) * 100 : 0
}

function serializeOrder<T extends { items: string; statusHistory: string }>(
  order: T
) {
  return {
    ...order,
    items: JSON.parse(order.items),
    statusHistory: JSON.parse(order.statusHistory),
  }
}

async function businessBySlug(slug: string) {
  return prisma.business.findUnique({
    where: { slug },
    include: {
      points: { where: { active: true }, orderBy: { createdAt: 'asc' } },
      menuItems: { where: { active: true }, orderBy: { sortOrder: 'asc' } },
      promos: { where: { active: true }, orderBy: { createdAt: 'asc' } },
      site: true,
      paymentAccount: { select: { status: true } },
    },
  })
}

publicRouter.get('/public/businesses/:slug', async (req, res) => {
  const business = await businessBySlug(param(req, 'slug'))
  if (!business || business.status !== 'ACTIVE') {
    res.status(404).json({ error: 'Business not found' })
    return
  }

  const feedback = await prisma.feedback.findMany({
    where: { businessId: business.id, published: true },
    orderBy: { createdAt: 'desc' },
    take: 20,
  })

  const site =
    business.site?.publishStatus === 'published'
      ? JSON.parse(business.site.config)
      : null

  const {
    ownerId: _ownerId,
    paymentAccount,
    ...publicBusiness
  } = business
  const points = business.points.map((point) => ({
    ...point,
    overrides: JSON.parse(point.overrides) as unknown,
  }))

  res.json({
    business: {
      ...publicBusiness,
      points,
      mpConnected: paymentAccount?.status === 'connected',
    },
    site,
    feedback,
  })
})

publicRouter.get('/public/tags/:code', async (req, res) => {
  const point = await prisma.point.findUnique({
    where: { publicId: param(req, 'code') },
    include: { business: { select: { slug: true, status: true } } },
  })

  if (!point || !point.active || point.business.status !== 'ACTIVE') {
    res.status(404).json({ error: 'Tag not found' })
    return
  }

  res.json({
    slug: point.business.slug,
    pointId: point.id,
    pointPublicId: point.publicId,
  })
})

publicRouter.post('/public/businesses/:slug/events', async (req, res) => {
  const parsed = eventSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid event payload' })
    return
  }

  const business = await prisma.business.findUnique({
    where: { slug: param(req, 'slug') },
    select: { id: true },
  })
  if (!business) {
    res.status(404).json({ error: 'Business not found' })
    return
  }

  if (parsed.data.pointId) {
    const point = await prisma.point.findFirst({
      where: { id: parsed.data.pointId, businessId: business.id },
      select: { id: true },
    })
    if (!point) {
      res.status(400).json({ error: 'Point does not belong to business' })
      return
    }
  }

  const event = await prisma.event.create({
    data: {
      businessId: business.id,
      pointId: parsed.data.pointId ?? null,
      type: parsed.data.type,
      source: parsed.data.source,
      device: parsed.data.device,
      meta: parsed.data.meta ? JSON.stringify(parsed.data.meta) : null,
    },
  })

  res.status(201).json({ event })
})

publicRouter.post('/public/businesses/:slug/orders', async (req, res) => {
  const parsed = orderSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid order payload' })
    return
  }

  const business = await businessBySlug(param(req, 'slug'))
  if (!business || business.status !== 'ACTIVE') {
    res.status(404).json({ error: 'Business not found' })
    return
  }

  const menuById = new Map(business.menuItems.map((item) => [item.id, item]))
  const items = parsed.data.items
    .map((line) => {
      const item = menuById.get(line.menuItemId)
      if (!item) return null
      const priceCents = parsePriceToCents(item.price)
      return {
        menuItemId: item.id,
        name: item.name,
        price: item.price,
        priceCents,
        qty: line.qty,
        totalCents: priceCents * line.qty,
      }
    })
    .filter((line): line is NonNullable<typeof line> => line !== null)

  if (items.length === 0) {
    res.status(400).json({ error: 'No valid menu items in order' })
    return
  }

  if (parsed.data.pointId) {
    const point = business.points.find(
      (item) => item.id === parsed.data.pointId
    )
    if (!point) {
      res.status(400).json({ error: 'Point does not belong to business' })
      return
    }
  }

  const totalCents = items.reduce((sum, line) => sum + line.totalCents, 0)
  const max = await prisma.order.aggregate({
    where: { businessId: business.id },
    _max: { number: true },
  })
  const number = (max._max.number ?? 0) + 1
  const now = new Date()
  const statusHistory = [
    {
      status: 'pending',
      message: DEFAULT_STATUS_MESSAGE,
      at: now.toISOString(),
    },
  ]

  const order = await prisma.order.create({
    data: {
      businessId: business.id,
      pointId: parsed.data.pointId ?? null,
      number,
      items: JSON.stringify(items),
      totalCents,
      fulfillment: parsed.data.fulfillment,
      status: 'pending',
      statusMessage: DEFAULT_STATUS_MESSAGE,
      paymentStatus: 'unpaid',
      customerName: parsed.data.customerName,
      customerPhone: parsed.data.customerPhone,
      address: parsed.data.address,
      note: parsed.data.note,
      statusHistory: JSON.stringify(statusHistory),
    },
  })

  res.status(201).json({ order: serializeOrder(order) })
})

publicRouter.get(
  '/public/businesses/:slug/orders/:orderId',
  async (req, res) => {
    const business = await prisma.business.findUnique({
      where: { slug: param(req, 'slug') },
      select: { id: true },
    })
    if (!business) {
      res.status(404).json({ error: 'Business not found' })
      return
    }

    const order = await prisma.order.findFirst({
      where: { id: param(req, 'orderId'), businessId: business.id },
    })
    if (!order) {
      res.status(404).json({ error: 'Order not found' })
      return
    }

    res.json({ order: serializeOrder(order) })
  }
)

publicRouter.post('/public/businesses/:slug/feedback', async (req, res) => {
  const parsed = feedbackSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid feedback payload' })
    return
  }

  const business = await prisma.business.findUnique({
    where: { slug: param(req, 'slug') },
    select: { id: true },
  })
  if (!business) {
    res.status(404).json({ error: 'Business not found' })
    return
  }

  if (parsed.data.pointId) {
    const point = await prisma.point.findFirst({
      where: { id: parsed.data.pointId, businessId: business.id },
      select: { id: true },
    })
    if (!point) {
      res.status(400).json({ error: 'Point does not belong to business' })
      return
    }
  }

  const feedback = await prisma.feedback.create({
    data: {
      businessId: business.id,
      pointId: parsed.data.pointId ?? null,
      rating: parsed.data.rating,
      name: parsed.data.name,
      message: parsed.data.message,
    },
  })

  res.status(201).json({ feedback })
})

publicRouter.get('/public/status', (_req, res) => {
  res.json({ statuses: ORDER_STATUSES })
})
