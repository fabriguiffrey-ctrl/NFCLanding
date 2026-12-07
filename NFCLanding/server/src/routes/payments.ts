import { Router, type Request } from 'express'
import { z } from 'zod'

import { prisma } from '../db.js'
import { env } from '../env.js'
import { decryptSecret, encryptSecret, signState, verifyState } from '../lib/crypto.js'
import {
  createMercadoPagoPreference,
  exchangeMercadoPagoCode,
  getMercadoPagoPayment,
  mercadoPagoAuthUrl,
  mercadoPagoConfigured,
  verifyMercadoPagoSignature,
} from '../lib/mercadopago.js'
import { param } from '../lib/params.js'
import { loadBusiness, requireAuth } from '../middleware/auth.js'

const coordinateSchema = z.object({
  message: z.string().trim().max(400).optional(),
})

const publicPaymentsRouter = Router()
const paymentsRouter = Router()
const webhookRouter = Router()

function serializeOrder<T extends { items: string; statusHistory: string }>(
  order: T
) {
  return {
    ...order,
    items: JSON.parse(order.items),
    statusHistory: JSON.parse(order.statusHistory),
  }
}

function paymentStatusFromMp(status: string) {
  if (status === 'approved') return 'approved'
  if (['pending', 'in_process', 'authorized'].includes(status)) return 'pending'
  if (['refunded', 'charged_back'].includes(status)) return 'refunded'
  if (status === 'cancelled') return 'cancelled'
  if (status === 'rejected') return 'rejected'
  return 'failed'
}

async function accountForBusiness(businessId: string) {
  return prisma.businessPaymentAccount.findUnique({
    where: { businessId },
  })
}

publicPaymentsRouter.post(
  '/public/businesses/:slug/orders/:orderId/checkout',
  async (req, res, next) => {
    try {
      const business = await prisma.business.findUnique({
        where: { slug: param(req, 'slug') },
        include: { paymentAccount: true },
      })
      if (!business || business.status !== 'ACTIVE') {
        res.status(404).json({ error: 'Business not found' })
        return
      }

      const order = await prisma.order.findFirst({
        where: {
          id: param(req, 'orderId'),
          businessId: business.id,
        },
      })
      if (!order) {
        res.status(404).json({ error: 'Order not found' })
        return
      }
      if (order.paymentStatus === 'paid') {
        res.status(409).json({ error: 'El pedido ya esta pagado' })
        return
      }
      if (order.status === 'cancelled') {
        res.status(409).json({ error: 'El pedido esta cancelado' })
        return
      }
      if (order.totalCents <= 0) {
        res.status(400).json({ error: 'El pedido no tiene un total valido' })
        return
      }
      if (business.paymentMode === 'coordinate') {
        res.status(409).json({ error: 'Este negocio coordina el pago directamente' })
        return
      }
      if (!mercadoPagoConfigured()) {
        res.status(503).json({ error: 'Mercado Pago no esta configurado' })
        return
      }
      if (!business.paymentAccount || business.paymentAccount.status !== 'connected') {
        res.status(409).json({
          error: 'El negocio todavia no conecto Mercado Pago',
          code: 'MP_NOT_CONNECTED',
        })
        return
      }

      const accessToken = decryptSecret(business.paymentAccount.accessToken)
      const preference = await createMercadoPagoPreference(accessToken, {
        items: [
          {
            id: order.id,
            title: `Pedido #${order.number} - ${business.name}`,
            quantity: 1,
            currency_id: 'ARS',
            unit_price: Number((order.totalCents / 100).toFixed(2)),
          },
        ],
        external_reference: order.id,
        notification_url: `${env.API_URL}/api/webhooks/mercadopago?businessId=${business.id}`,
        back_urls: {
          success: `${env.APP_URL}/b/${business.slug}?payment=success&order=${order.id}`,
          pending: `${env.APP_URL}/b/${business.slug}?payment=pending&order=${order.id}`,
          failure: `${env.APP_URL}/b/${business.slug}?payment=failure&order=${order.id}`,
        },
        auto_return: 'approved',
        statement_descriptor: 'DETOQUE',
        metadata: {
          businessId: business.id,
          orderId: order.id,
        },
      })

      const payment = await prisma.payment.create({
        data: {
          businessId: business.id,
          orderId: order.id,
          provider: 'mercadopago',
          method: 'mercadopago',
          status: 'pending',
          amountCents: order.totalCents,
          currency: 'ARS',
          providerPreferenceId: preference.id,
          externalReference: order.id,
        },
      })

      await prisma.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: 'pending',
          paymentMethod: 'mercadopago',
        },
      })

      res.status(201).json({
        payment: { id: payment.id, status: payment.status },
        initPoint: preference.init_point,
        sandboxInitPoint: preference.sandbox_init_point || null,
      })
    } catch (error) {
      next(error)
    }
  }
)

publicPaymentsRouter.post(
  '/public/businesses/:slug/orders/:orderId/coordinate',
  async (req, res, next) => {
    try {
      const parsed = coordinateSchema.safeParse(req.body ?? {})
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid coordination payload' })
        return
      }

      const business = await prisma.business.findUnique({
        where: { slug: param(req, 'slug') },
      })
      if (!business || business.status !== 'ACTIVE') {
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
      if (order.paymentStatus === 'paid') {
        res.status(409).json({ error: 'El pedido ya esta pagado' })
        return
      }
      if (order.status === 'cancelled') {
        res.status(409).json({ error: 'El pedido esta cancelado' })
        return
      }

      const updated = await prisma.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: 'pending_coordination',
          paymentMethod: 'coordinate',
        },
      })

      await prisma.notification.create({
        data: {
          businessId: business.id,
          type: 'coordination',
          title: `Pedido #${order.number} para coordinar`,
          body:
            parsed.data.message ||
            `${order.customerName || 'Un cliente'} quiere coordinar el pago y la entrega del pedido.`,
          orderId: order.id,
          meta: JSON.stringify({
            customerName: order.customerName,
            customerPhone: order.customerPhone,
            totalCents: order.totalCents,
            items: JSON.parse(order.items),
          }),
        },
      })

      res.json({ order: serializeOrder(updated) })
    } catch (error) {
      next(error)
    }
  }
)

paymentsRouter.use(requireAuth)

paymentsRouter.get(
  '/payments/mercadopago/connect',
  async (req, res) => {
    const businessId =
      typeof req.query.businessId === 'string' ? req.query.businessId : ''
    if (!businessId) {
      res.status(400).json({ error: 'businessId is required' })
      return
    }

    const business = await prisma.business.findUnique({
      where: { id: businessId },
      select: { id: true, ownerId: true },
    })
    if (!business || business.ownerId !== req.user?.id) {
      res.status(403).json({ error: 'Insufficient permissions' })
      return
    }
    if (!mercadoPagoConfigured()) {
      res.status(503).json({
        error:
          'Falta configurar MP_CLIENT_ID y MP_CLIENT_SECRET en el servidor',
      })
      return
    }

    const state = signState({
      businessId: business.id,
      userId: req.user?.id,
    })
    res.json({ url: mercadoPagoAuthUrl(state) })
  }
)

paymentsRouter.get('/payments/mercadopago/status', async (req, res) => {
  const businessId =
    typeof req.query.businessId === 'string' ? req.query.businessId : ''
  if (!businessId) {
    res.status(400).json({ error: 'businessId is required' })
    return
  }

  const business = await prisma.business.findUnique({
    where: { id: businessId },
    include: {
      paymentAccount: {
        select: {
          status: true,
          mpUserId: true,
          liveMode: true,
          connectedAt: true,
          updatedAt: true,
        },
      },
    },
  })
  if (!business || business.ownerId !== req.user?.id) {
    res.status(403).json({ error: 'Insufficient permissions' })
    return
  }

  res.json({
    connected: business.paymentAccount?.status === 'connected',
    account: business.paymentAccount,
    configured: mercadoPagoConfigured(),
  })
})

paymentsRouter.delete(
  '/payments/mercadopago/:businessId',
  loadBusiness,
  async (req, res) => {
    await prisma.businessPaymentAccount.deleteMany({
      where: { businessId: param(req, 'businessId') },
    })
    res.status(204).send()
  }
)

webhookRouter.get('/payments/mercadopago/callback', async (req, res) => {
  const code = typeof req.query.code === 'string' ? req.query.code : ''
  const state = typeof req.query.state === 'string' ? req.query.state : ''
  const payload = verifyState(state)

  if (!code || !payload || typeof payload.businessId !== 'string') {
    res.redirect(`${env.APP_URL}/dashboard/ingresos?mp=error`)
    return
  }

  try {
    const token = await exchangeMercadoPagoCode(code)
    const expiresAt = token.expires_in
      ? new Date(Date.now() + token.expires_in * 1000)
      : null

    await prisma.businessPaymentAccount.upsert({
      where: { businessId: payload.businessId },
      create: {
        businessId: payload.businessId,
        accessToken: encryptSecret(token.access_token),
        refreshToken: token.refresh_token
          ? encryptSecret(token.refresh_token)
          : '',
        expiresAt,
        mpUserId: token.user_id ? String(token.user_id) : '',
        liveMode: Boolean(token.live_mode),
        status: 'connected',
      },
      update: {
        accessToken: encryptSecret(token.access_token),
        refreshToken: token.refresh_token
          ? encryptSecret(token.refresh_token)
          : '',
        expiresAt,
        mpUserId: token.user_id ? String(token.user_id) : '',
        liveMode: Boolean(token.live_mode),
        status: 'connected',
        connectedAt: new Date(),
      },
    })

    res.redirect(`${env.APP_URL}/dashboard/ingresos?mp=connected`)
  } catch {
    res.redirect(`${env.APP_URL}/dashboard/ingresos?mp=error`)
  }
})

type PayloadRouterRequest = Request & {
  query: Request['query'] & { businessId?: string; 'data.id'?: string; id?: string }
}

async function findBusinessAndAccount(req: PayloadRouterRequest) {
  const businessId =
    typeof req.query.businessId === 'string' ? req.query.businessId : ''
  if (businessId) {
    const account = await accountForBusiness(businessId)
    return account ? [account] : []
  }

  return prisma.businessPaymentAccount.findMany({
    where: { status: 'connected' },
    take: 25,
  })
}

async function processPaymentWebhook(
  businessId: string,
  accountId: string,
  paymentId: string
) {
  const account = await prisma.businessPaymentAccount.findUnique({
    where: { id: accountId },
  })
  if (!account) return false

  const providerPayment = await getMercadoPagoPayment(
    decryptSecret(account.accessToken),
    paymentId
  )
  if (
    account.mpUserId &&
    providerPayment.collector_id &&
    String(providerPayment.collector_id) !== account.mpUserId
  ) {
    return false
  }

  const orderId = providerPayment.external_reference
  if (!orderId) return false

  const order = await prisma.order.findFirst({
    where: { id: orderId, businessId },
  })
  if (!order) return false

  const internalStatus = paymentStatusFromMp(providerPayment.status)
  const eventKey = `${providerPayment.id}:${providerPayment.status}:${
    providerPayment.date_last_updated || ''
  }`

  const existing = await prisma.payment.findFirst({
    where: { providerPaymentId: String(providerPayment.id) },
  })

  const payment = existing
    ? await prisma.payment.update({
        where: { id: existing.id },
        data: {
          providerPaymentId: String(providerPayment.id),
          status: internalStatus,
          providerStatus: providerPayment.status,
          providerPayload: JSON.stringify(providerPayment),
          paidAt:
            internalStatus === 'approved'
              ? new Date(providerPayment.date_approved || Date.now())
              : existing.paidAt,
          method: providerPayment.payment_method_id || existing.method,
        },
      })
    : await prisma.payment.create({
        data: {
          businessId,
          orderId: order.id,
          provider: 'mercadopago',
          method: providerPayment.payment_method_id || 'mercadopago',
          status: internalStatus,
          amountCents: Math.round(
            (providerPayment.transaction_amount || order.totalCents / 100) * 100
          ),
          currency: providerPayment.currency_id || 'ARS',
          providerPaymentId: String(providerPayment.id),
          providerStatus: providerPayment.status,
          providerPayload: JSON.stringify(providerPayment),
          externalReference: order.id,
          paidAt:
            internalStatus === 'approved'
              ? new Date(providerPayment.date_approved || Date.now())
              : null,
        },
      })

  const event = await prisma.paymentEvent.findUnique({
    where: { providerEventId: eventKey },
  })
  if (!event) {
    await prisma.paymentEvent.create({
      data: {
        paymentId: payment.id,
        providerEventId: eventKey,
        type: 'payment',
        status: internalStatus,
        payload: JSON.stringify(providerPayment),
      },
    })
  }

  if (internalStatus === 'approved') {
    await prisma.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: 'paid',
        paymentMethod: 'mercadopago',
        paidAt: payment.paidAt || new Date(),
      },
    })

    await prisma.cashMovement.upsert({
      where: { paymentId: payment.id },
      create: {
        businessId,
        orderId: order.id,
        paymentId: payment.id,
        kind: 'income',
        concept: `Pedido #${order.number}`,
        amountCents: payment.amountCents,
        method: 'mercadopago',
        status: 'confirmed',
        occurredAt: payment.paidAt || new Date(),
      },
      update: {
        status: 'confirmed',
        amountCents: payment.amountCents,
      },
    })

    if (!event) {
      await prisma.notification.create({
        data: {
          businessId,
          type: 'payment',
          title: `Pago acreditado · Pedido #${order.number}`,
          body: `Mercado Pago acredito ${payment.currency} ${(
            payment.amountCents / 100
          ).toFixed(2)}.`,
          orderId: order.id,
        },
      })
    }
  } else if (internalStatus === 'refunded') {
    await prisma.order.update({
      where: { id: order.id },
      data: { paymentStatus: 'refunded' },
    })
    await prisma.cashMovement.updateMany({
      where: { paymentId: payment.id },
      data: { status: 'void' },
    })
  } else if (internalStatus === 'pending') {
    await prisma.order.update({
      where: { id: order.id },
      data: { paymentStatus: 'pending', paymentMethod: 'mercadopago' },
    })
  } else if (['failed', 'rejected', 'cancelled'].includes(internalStatus)) {
    await prisma.order.update({
      where: { id: order.id },
      data: { paymentStatus: 'failed' },
    })
  }

  return true
}

webhookRouter.post('/webhooks/mercadopago', async (req, res, next) => {
  try {
    const dataId = String(
      req.body?.data?.id ??
        req.query['data.id'] ??
        req.query.id ??
        ''
    )
    if (!dataId) {
      res.status(200).json({ ok: true, ignored: true })
      return
    }

    const signature = req.header('x-signature') || ''
    const requestId = req.header('x-request-id') || ''
    if (!verifyMercadoPagoSignature(dataId, requestId, signature)) {
      res.status(401).json({ error: 'Invalid Mercado Pago signature' })
      return
    }

    const accounts = await findBusinessAndAccount(req as PayloadRouterRequest)
    for (const account of accounts) {
      try {
        const handled = await processPaymentWebhook(
          account.businessId,
          account.id,
          dataId
        )
        if (handled) {
          res.json({ ok: true })
          return
        }
      } catch {
        // Try the next connected account.
      }
    }

    res.status(200).json({ ok: true, ignored: true })
  } catch (error) {
    next(error)
  }
})

export { publicPaymentsRouter, paymentsRouter, webhookRouter }
