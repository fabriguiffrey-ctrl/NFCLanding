import { Router, type Request } from 'express'
import { z } from 'zod'

import { prisma } from '../db.js'
import { loadBusiness, requireAuth } from '../middleware/auth.js'
import { param } from '../lib/params.js'

export const ORDER_STATUSES = [
  'pending',
  'preparing',
  'ready',
  'on_the_way',
  'delivered',
  'cancelled',
] as const

const statusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  message: z.string().trim().max(300).optional(),
})

export const orderRouter = Router()

orderRouter.use(requireAuth)

function serializeOrder<T extends { items: string; statusHistory: string }>(
  order: T
) {
  return {
    ...order,
    items: JSON.parse(order.items),
    statusHistory: JSON.parse(order.statusHistory),
  }
}

orderRouter.get(
  '/businesses/:businessId/orders',
  loadBusiness,
  async (req, res) => {
    const status =
      typeof req.query.status === 'string' ? req.query.status : undefined
    const fulfillment =
      typeof req.query.fulfillment === 'string'
        ? req.query.fulfillment
        : undefined
    const limit = Math.min(Number(req.query.limit) || 100, 200)

    const orders = await prisma.order.findMany({
      where: {
        businessId: param(req, 'businessId'),
        ...(status ? { status } : {}),
        ...(fulfillment ? { fulfillment } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    })

    res.json({ orders: orders.map(serializeOrder) })
  }
)

async function findOrderForUser(req: Request) {
  const order = await prisma.order.findUnique({
    where: { id: param(req, 'orderId') },
    include: { business: { select: { ownerId: true } } },
  })

  if (!order) return { error: 'not_found' as const }
  if (req.user?.role !== 'ADMIN' && order.business.ownerId !== req.user?.id) {
    return { error: 'forbidden' as const }
  }

  return { order }
}

orderRouter.get('/orders/:orderId', async (req, res) => {
  const found = await findOrderForUser(req)
  if ('error' in found) {
    res
      .status(found.error === 'not_found' ? 404 : 403)
      .json({ error: 'Order not found' })
    return
  }

  res.json({ order: serializeOrder(found.order) })
})

orderRouter.patch('/orders/:orderId/status', async (req, res) => {
  const found = await findOrderForUser(req)
  if ('error' in found) {
    res
      .status(found.error === 'not_found' ? 404 : 403)
      .json({ error: 'Order not found' })
    return
  }

  const parsed = statusSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid status payload' })
    return
  }

  const history = JSON.parse(found.order.statusHistory) as unknown[]
  history.push({
    status: parsed.data.status,
    message: parsed.data.message ?? '',
    at: new Date().toISOString(),
    actorId: req.user?.id ?? null,
  })

  const order = await prisma.order.update({
    where: { id: found.order.id },
    data: {
      status: parsed.data.status,
      statusMessage: parsed.data.message ?? found.order.statusMessage,
      statusHistory: JSON.stringify(history),
    },
  })

  res.json({ order: serializeOrder(order) })
})
