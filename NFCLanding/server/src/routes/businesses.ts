import { Router, type Request } from 'express'
import { z } from 'zod'

import { prisma } from '../db.js'
import { loadBusiness, requireAuth, requireRole } from '../middleware/auth.js'
import { param } from '../lib/params.js'
import { buildImageUsage } from '../lib/uploads.js'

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
  brandDark: z.string().trim().default('#2a1710'),
  brandAccent: z.string().trim().default(''),
  commerceEnabled: z.boolean().default(true),
  paymentMode: z.enum(['mp', 'coordinate', 'both']).default('coordinate'),
  feedbackEnabled: z.boolean().default(true),
  fulfillmentModes: z
    .preprocess(
      (value) => {
        if (typeof value !== 'string') return value
        try {
          return JSON.parse(value)
        } catch {
          return value
        }
      },
      z.array(z.enum(['pickup', 'delivery'])).min(1)
    )
    .default(['pickup'])
    .transform((modes) => JSON.stringify(modes)),
  feedbackTitle: z.string().trim().default(''),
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
})

const updateBusinessSchema = z.object(businessFields).partial()

const pointSchema = z.object({
  publicId: z
    .string()
    .trim()
    .min(2)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().trim().min(1),
  type: z.enum(['TOQUE', 'QR']).default('TOQUE'),
  location: z.string().trim().default(''),
  active: z.boolean().default(true),
  overrides: z
    .record(z.string(), z.unknown())
    .default({ actions: {} })
    .transform((value) => JSON.stringify(value)),
})

const updatePointSchema = pointSchema.partial()

const menuItemSchema = z.object({
  name: z.string().trim().min(1),
  description: z.string().trim().default(''),
  price: z.string().trim().default(''),
  sortOrder: z.number().int().default(0),
  active: z.boolean().default(true),
})

const updateMenuItemSchema = menuItemSchema.partial()

const promoSchema = z.object({
  title: z.string().trim().min(1),
  detail: z.string().trim().default(''),
  active: z.boolean().default(true),
})

const updatePromoSchema = promoSchema.partial()

export const businessRouter = Router()

businessRouter.use(requireAuth)

businessRouter.get('/businesses', async (req, res) => {
  const businesses = await prisma.business.findMany({
    where: { ownerId: req.user?.id ?? '' },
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

  const business = await prisma.business.create({
    data: {
      ...parsed.data,
      ownerId: req.user?.id as string,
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
        media: { orderBy: { createdAt: 'desc' } },
        site: true,
        paymentAccount: {
          select: {
            status: true,
            mpUserId: true,
            liveMode: true,
            connectedAt: true,
          },
        },
      },
    })

    if (!business) {
      res.status(404).json({ error: 'Business not found' })
      return
    }

    res.json({
      business: {
        ...business,
        imageUsage: buildImageUsage(
          business.media.length,
          business.extraImageSlots
        ),
      },
    })
  }
)

const imageSlotsSchema = z.object({
  extraImageSlots: z.number().int().min(0).max(100),
})

businessRouter.post(
  '/businesses/:businessId/image-slots',
  requireRole('ADMIN'),
  async (req, res, next) => {
    const parsed = imageSlotsSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: 'Cantidad de imágenes inválida' })
      return
    }

    try {
      const business = await prisma.business.update({
        where: { id: param(req, 'businessId') },
        data: { extraImageSlots: parsed.data.extraImageSlots },
        include: { _count: { select: { media: true } } },
      })

      res.json({
        business,
        imageUsage: buildImageUsage(
          business._count.media,
          business.extraImageSlots
        ),
      })
    } catch (error) {
      next(error)
    }
  }
)

businessRouter.post(
  '/businesses/:businessId/image-slots/request',
  loadBusiness,
  async (req, res, next) => {
    try {
      const business = await prisma.business.findUnique({
        where: { id: param(req, 'businessId') },
        include: { _count: { select: { media: true } } },
      })

      if (!business) {
        res.status(404).json({ error: 'Business not found' })
        return
      }

      const imageUsage = buildImageUsage(
        business._count.media,
        business.extraImageSlots
      )

      const request = await prisma.lead.create({
        data: {
          name: req.user?.name ?? business.name,
          email: req.user?.email ?? '',
          phone: business.whatsapp,
          businessType: business.category,
          message: `Solicita ampliar el cupo de imágenes de "${business.name}" (usa ${imageUsage.used}/${imageUsage.limit}).`,
        },
      })

      res.status(201).json({
        request: { id: request.id, status: request.status },
        imageUsage,
      })
    } catch (error) {
      next(error)
    }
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
  if (point.business.ownerId !== req.user?.id) {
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

async function findMenuItemForUser(req: Request) {
  const item = await prisma.menuItem.findUnique({
    where: { id: param(req, 'menuItemId') },
    include: { business: { select: { ownerId: true } } },
  })

  if (!item) return { error: 'not_found' as const }
  if (item.business.ownerId !== req.user?.id) {
    return { error: 'forbidden' as const }
  }

  return { item }
}

async function findPromoForUser(req: Request) {
  const promo = await prisma.promo.findUnique({
    where: { id: param(req, 'promoId') },
    include: { business: { select: { ownerId: true } } },
  })

  if (!promo) return { error: 'not_found' as const }
  if (promo.business.ownerId !== req.user?.id) {
    return { error: 'forbidden' as const }
  }

  return { promo }
}

businessRouter.get(
  '/businesses/:businessId/menu-items',
  loadBusiness,
  async (req, res) => {
    const items = await prisma.menuItem.findMany({
      where: { businessId: param(req, 'businessId') },
      orderBy: { sortOrder: 'asc' },
    })
    res.json({ items })
  }
)

businessRouter.post(
  '/businesses/:businessId/menu-items',
  loadBusiness,
  async (req, res) => {
    const parsed = menuItemSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid menu item payload' })
      return
    }

    const count = await prisma.menuItem.count({
      where: { businessId: param(req, 'businessId') },
    })
    const item = await prisma.menuItem.create({
      data: {
        ...parsed.data,
        sortOrder: parsed.data.sortOrder || count,
        businessId: param(req, 'businessId'),
      },
    })
    res.status(201).json({ item })
  }
)

businessRouter.patch('/menu-items/:menuItemId', async (req, res) => {
  const found = await findMenuItemForUser(req)
  if ('error' in found) {
    res
      .status(found.error === 'not_found' ? 404 : 403)
      .json({ error: 'Menu item not found' })
    return
  }

  const parsed = updateMenuItemSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid menu item payload' })
    return
  }

  const item = await prisma.menuItem.update({
    where: { id: found.item.id },
    data: parsed.data,
  })
  res.json({ item })
})

businessRouter.delete('/menu-items/:menuItemId', async (req, res) => {
  const found = await findMenuItemForUser(req)
  if ('error' in found) {
    res
      .status(found.error === 'not_found' ? 404 : 403)
      .json({ error: 'Menu item not found' })
    return
  }

  await prisma.menuItem.delete({ where: { id: found.item.id } })
  res.status(204).send()
})

businessRouter.get(
  '/businesses/:businessId/promos',
  loadBusiness,
  async (req, res) => {
    const promos = await prisma.promo.findMany({
      where: { businessId: param(req, 'businessId') },
      orderBy: { createdAt: 'asc' },
    })
    res.json({ promos })
  }
)

businessRouter.post(
  '/businesses/:businessId/promos',
  loadBusiness,
  async (req, res) => {
    const parsed = promoSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid promo payload' })
      return
    }

    const promo = await prisma.promo.create({
      data: { ...parsed.data, businessId: param(req, 'businessId') },
    })
    res.status(201).json({ promo })
  }
)

businessRouter.patch('/promos/:promoId', async (req, res) => {
  const found = await findPromoForUser(req)
  if ('error' in found) {
    res
      .status(found.error === 'not_found' ? 404 : 403)
      .json({ error: 'Promo not found' })
    return
  }

  const parsed = updatePromoSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid promo payload' })
    return
  }

  const promo = await prisma.promo.update({
    where: { id: found.promo.id },
    data: parsed.data,
  })
  res.json({ promo })
})

businessRouter.delete('/promos/:promoId', async (req, res) => {
  const found = await findPromoForUser(req)
  if ('error' in found) {
    res
      .status(found.error === 'not_found' ? 404 : 403)
      .json({ error: 'Promo not found' })
    return
  }

  await prisma.promo.delete({ where: { id: found.promo.id } })
  res.status(204).send()
})
