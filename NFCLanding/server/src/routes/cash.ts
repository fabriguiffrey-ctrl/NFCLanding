import { Router, type Request } from 'express'
import { z } from 'zod'

import { prisma } from '../db.js'
import { param } from '../lib/params.js'
import { loadBusiness, requireAuth } from '../middleware/auth.js'

const CASH_STATUSES = ['pending', 'confirmed', 'reconciled', 'void'] as const

const movementSchema = z.object({
  kind: z.enum(['income', 'expense']),
  concept: z.string().trim().min(1).max(160),
  amountCents: z.number().int().positive(),
  method: z.string().trim().max(30).default(''),
  categoryId: z.string().trim().min(1).nullable().optional(),
  status: z.enum(CASH_STATUSES).default('confirmed'),
  note: z.string().trim().max(300).default(''),
  occurredAt: z.coerce.date().optional(),
})

const updateMovementSchema = movementSchema.partial()

const categorySchema = z.object({
  name: z.string().trim().min(1).max(80),
  kind: z.enum(['income', 'expense']).default('expense'),
  color: z.string().trim().max(20).default(''),
})

const updateCategorySchema = categorySchema.partial()

export const cashRouter = Router()

cashRouter.use(requireAuth)

function summarize(movements: { kind: string; amountCents: number; status: string }[]) {
  return movements.reduce(
    (acc, movement) => {
      if (movement.status === 'void') return acc
      if (movement.kind === 'income') acc.incomeCents += movement.amountCents
      if (movement.kind === 'expense') acc.expenseCents += movement.amountCents
      if (movement.status === 'pending') acc.pendingCents += movement.amountCents
      return acc
    },
    {
      incomeCents: 0,
      expenseCents: 0,
      balanceCents: 0,
      pendingCents: 0,
    }
  )
}

cashRouter.get('/businesses/:businessId/cash', loadBusiness, async (req, res) => {
  const businessId = param(req, 'businessId')
  const [movements, categories] = await Promise.all([
    prisma.cashMovement.findMany({
      where: { businessId },
      orderBy: { occurredAt: 'desc' },
      include: { category: { select: { id: true, name: true, kind: true } } },
    }),
    prisma.cashCategory.findMany({
      where: { businessId },
      orderBy: { name: 'asc' },
    }),
  ])

  const summary = summarize(movements)
  summary.balanceCents = summary.incomeCents - summary.expenseCents

  res.json({ movements, categories, summary })
})

async function findCategoryForBusiness(businessId: string, categoryId?: string | null) {
  if (!categoryId) return null
  return prisma.cashCategory.findFirst({
    where: { id: categoryId, businessId },
  })
}

cashRouter.post(
  '/businesses/:businessId/cash-movements',
  loadBusiness,
  async (req, res) => {
    const parsed = movementSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid cash movement payload' })
      return
    }

    const businessId = param(req, 'businessId')
    const category = await findCategoryForBusiness(
      businessId,
      parsed.data.categoryId
    )
    if (parsed.data.categoryId && !category) {
      res.status(400).json({ error: 'Category does not belong to business' })
      return
    }

    const movement = await prisma.cashMovement.create({
      data: {
        businessId,
        kind: parsed.data.kind,
        concept: parsed.data.concept,
        amountCents: parsed.data.amountCents,
        method: parsed.data.method,
        categoryId: category?.id ?? null,
        status: parsed.data.status,
        note: parsed.data.note,
        occurredAt: parsed.data.occurredAt ?? new Date(),
        reconciledAt:
          parsed.data.status === 'reconciled' ? new Date() : null,
      },
      include: { category: { select: { id: true, name: true, kind: true } } },
    })

    res.status(201).json({ movement })
  }
)

async function findMovementForUser(req: Request) {
  const movement = await prisma.cashMovement.findUnique({
    where: { id: param(req, 'movementId') },
    include: { business: { select: { ownerId: true } } },
  })
  if (!movement) return { error: 'not_found' as const }
  if (movement.business.ownerId !== req.user?.id) {
    return { error: 'forbidden' as const }
  }
  return { movement }
}

cashRouter.patch('/cash-movements/:movementId', async (req, res) => {
  const found = await findMovementForUser(req)
  if ('error' in found) {
    res
      .status(found.error === 'not_found' ? 404 : 403)
      .json({ error: 'Cash movement not found' })
    return
  }

  const parsed = updateMovementSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid cash movement payload' })
    return
  }

  const category = await findCategoryForBusiness(
    found.movement.businessId,
    parsed.data.categoryId
  )
  if (parsed.data.categoryId && !category) {
    res.status(400).json({ error: 'Category does not belong to business' })
    return
  }

  const movement = await prisma.cashMovement.update({
    where: { id: found.movement.id },
    data: {
      ...parsed.data,
      ...(parsed.data.categoryId !== undefined
        ? { categoryId: category?.id ?? null }
        : {}),
      ...(parsed.data.status === 'reconciled'
        ? { reconciledAt: new Date() }
        : {}),
    },
    include: { category: { select: { id: true, name: true, kind: true } } },
  })

  res.json({ movement })
})

cashRouter.delete('/cash-movements/:movementId', async (req, res) => {
  const found = await findMovementForUser(req)
  if ('error' in found) {
    res
      .status(found.error === 'not_found' ? 404 : 403)
      .json({ error: 'Cash movement not found' })
    return
  }
  if (found.movement.paymentId) {
    res.status(409).json({
      error: 'Los movimientos generados por un pago no se eliminan. Anulalos.',
    })
    return
  }

  await prisma.cashMovement.delete({ where: { id: found.movement.id } })
  res.status(204).send()
})

cashRouter.post('/cash-movements/:movementId/reconcile', async (req, res) => {
  const found = await findMovementForUser(req)
  if ('error' in found) {
    res
      .status(found.error === 'not_found' ? 404 : 403)
      .json({ error: 'Cash movement not found' })
    return
  }

  const movement = await prisma.cashMovement.update({
    where: { id: found.movement.id },
    data: { status: 'reconciled', reconciledAt: new Date() },
    include: { category: { select: { id: true, name: true, kind: true } } },
  })

  res.json({ movement })
})

cashRouter.get(
  '/businesses/:businessId/cash-categories',
  loadBusiness,
  async (req, res) => {
    const categories = await prisma.cashCategory.findMany({
      where: { businessId: param(req, 'businessId') },
      orderBy: { name: 'asc' },
    })
    res.json({ categories })
  }
)

cashRouter.post(
  '/businesses/:businessId/cash-categories',
  loadBusiness,
  async (req, res) => {
    const parsed = categorySchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid cash category payload' })
      return
    }

    const category = await prisma.cashCategory.create({
      data: { ...parsed.data, businessId: param(req, 'businessId') },
    })
    res.status(201).json({ category })
  }
)

async function findCategoryForUser(req: Request) {
  const category = await prisma.cashCategory.findUnique({
    where: { id: param(req, 'categoryId') },
    include: { business: { select: { ownerId: true } } },
  })
  if (!category) return { error: 'not_found' as const }
  if (category.business.ownerId !== req.user?.id) {
    return { error: 'forbidden' as const }
  }
  return { category }
}

cashRouter.patch('/cash-categories/:categoryId', async (req, res) => {
  const found = await findCategoryForUser(req)
  if ('error' in found) {
    res
      .status(found.error === 'not_found' ? 404 : 403)
      .json({ error: 'Cash category not found' })
    return
  }

  const parsed = updateCategorySchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid cash category payload' })
    return
  }

  const category = await prisma.cashCategory.update({
    where: { id: found.category.id },
    data: parsed.data,
  })
  res.json({ category })
})

cashRouter.delete('/cash-categories/:categoryId', async (req, res) => {
  const found = await findCategoryForUser(req)
  if ('error' in found) {
    res
      .status(found.error === 'not_found' ? 404 : 403)
      .json({ error: 'Cash category not found' })
    return
  }

  await prisma.cashCategory.delete({ where: { id: found.category.id } })
  res.status(204).send()
})
