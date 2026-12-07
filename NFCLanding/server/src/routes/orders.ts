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

const paymentSchema = z.object({
  action: z.enum(['mark_paid', 'mark_pending', 'mark_unpaid']),
  method: z.enum(['cash', 'transfer', 'other']).default('cash'),
  note: z.string().trim().max(300).default(''),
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
  if (order.business.ownerId !== req.user?.id) {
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

orderRouter.post('/orders/:orderId/payment', async (req, res, next) => {
  try {
    const found = await findOrderForUser(req)
    if ('error' in found) {
      res
        .status(found.error === 'not_found' ? 404 : 403)
        .json({ error: 'Order not found' })
      return
    }

    const parsed = paymentSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid payment payload' })
      return
    }

    if (parsed.data.action === 'mark_unpaid') {
      if (found.order.paymentMethod === 'mercadopago') {
        res.status(409).json({
          error:
            'Los pagos de Mercado Pago se revierten desde Mercado Pago. No se pueden marcar como impagos desde el panel.',
        })
        return
      }

      const manualPayments = await prisma.payment.findMany({
        where: {
          orderId: found.order.id,
          provider: 'manual',
          status: { in: ['pending', 'approved'] },
        },
      })
      for (const payment of manualPayments) {
        await prisma.payment.update({
          where: { id: payment.id },
          data: { status: 'cancelled' },
        })
        await prisma.cashMovement.updateMany({
          where: { paymentId: payment.id },
          data: { status: 'void' },
        })
      }

      const order = await prisma.order.update({
        where: { id: found.order.id },
        data: { paymentStatus: 'unpaid', paymentMethod: '', paidAt: null },
      })
      res.json({ order: serializeOrder(order) })
      return
    }

    if (parsed.data.action === 'mark_pending') {
      const existing = await prisma.payment.findFirst({
        where: {
          orderId: found.order.id,
          provider: 'manual',
          status: 'pending',
        },
      })
      if (!existing) {
        await prisma.payment.create({
          data: {
            businessId: found.order.businessId,
            orderId: found.order.id,
            provider: 'manual',
            method: parsed.data.method,
            status: 'pending',
            amountCents: found.order.totalCents,
            externalReference: found.order.id,
          },
        })
      }

      const order = await prisma.order.update({
        where: { id: found.order.id },
        data: {
          paymentStatus: 'pending_verification',
          paymentMethod: parsed.data.method,
        },
      })
      res.json({ order: serializeOrder(order) })
      return
    }

    if (found.order.paymentStatus === 'paid') {
      res.status(409).json({ error: 'El pedido ya esta pagado' })
      return
    }

    const pendingPayment = await prisma.payment.findFirst({
      where: {
        orderId: found.order.id,
        provider: 'manual',
        status: 'pending',
      },
    })

    const payment = pendingPayment
      ? await prisma.payment.update({
          where: { id: pendingPayment.id },
          data: {
            method: parsed.data.method,
            status: 'approved',
            amountCents: found.order.totalCents,
            paidAt: new Date(),
          },
        })
      : await prisma.payment.create({
          data: {
            businessId: found.order.businessId,
            orderId: found.order.id,
            provider: 'manual',
            method: parsed.data.method,
            status: 'approved',
            amountCents: found.order.totalCents,
            externalReference: found.order.id,
            paidAt: new Date(),
          },
        })

    await prisma.cashMovement.upsert({
      where: { paymentId: payment.id },
      create: {
        businessId: found.order.businessId,
        orderId: found.order.id,
        paymentId: payment.id,
        kind: 'income',
        concept: `Pedido #${found.order.number}`,
        amountCents: found.order.totalCents,
        method: parsed.data.method,
        status: 'confirmed',
        note: parsed.data.note,
      },
      update: {
        status: 'confirmed',
        note: parsed.data.note,
      },
    })

    const order = await prisma.order.update({
      where: { id: found.order.id },
      data: {
        paymentStatus: 'paid',
        paymentMethod: parsed.data.method,
        paidAt: new Date(),
      },
    })

    await prisma.notification.create({
      data: {
        businessId: found.order.businessId,
        type: 'payment',
        title: `Pago manual registrado · Pedido #${found.order.number}`,
        body: `Se registro un cobro en ${parsed.data.method} por ${(
          found.order.totalCents / 100
        ).toFixed(2)}.`,
        orderId: found.order.id,
      },
    })

    res.json({ order: serializeOrder(order) })
  } catch (error) {
    next(error)
  }
})
