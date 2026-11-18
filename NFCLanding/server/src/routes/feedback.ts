import { Router, type Request } from 'express'
import { z } from 'zod'

import { prisma } from '../db.js'
import { loadBusiness, requireAuth } from '../middleware/auth.js'
import { param } from '../lib/params.js'

const updateFeedbackSchema = z.object({
  published: z.boolean().optional(),
  name: z.string().trim().max(80).optional(),
  message: z.string().trim().max(1000).optional(),
  rating: z.number().int().min(1).max(5).optional(),
})

export const feedbackRouter = Router()

feedbackRouter.use(requireAuth)

feedbackRouter.get(
  '/businesses/:businessId/feedback',
  loadBusiness,
  async (req, res) => {
    const published =
      req.query.published === 'true'
        ? true
        : req.query.published === 'false'
          ? false
          : undefined

    const feedback = await prisma.feedback.findMany({
      where: {
        businessId: param(req, 'businessId'),
        ...(published === undefined ? {} : { published }),
      },
      orderBy: { createdAt: 'desc' },
    })

    res.json({ feedback })
  }
)

async function findFeedbackForUser(req: Request) {
  const feedback = await prisma.feedback.findUnique({
    where: { id: param(req, 'feedbackId') },
    include: { business: { select: { ownerId: true } } },
  })

  if (!feedback) return { error: 'not_found' as const }
  if (req.user?.role !== 'ADMIN' && feedback.business.ownerId !== req.user?.id) {
    return { error: 'forbidden' as const }
  }

  return { feedback }
}

feedbackRouter.patch('/feedback/:feedbackId', async (req, res) => {
  const found = await findFeedbackForUser(req)
  if ('error' in found) {
    res
      .status(found.error === 'not_found' ? 404 : 403)
      .json({ error: 'Feedback not found' })
    return
  }

  const parsed = updateFeedbackSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid feedback payload' })
    return
  }

  const feedback = await prisma.feedback.update({
    where: { id: found.feedback.id },
    data: parsed.data,
  })

  res.json({ feedback })
})

feedbackRouter.delete('/feedback/:feedbackId', async (req, res) => {
  const found = await findFeedbackForUser(req)
  if ('error' in found) {
    res
      .status(found.error === 'not_found' ? 404 : 403)
      .json({ error: 'Feedback not found' })
    return
  }

  await prisma.feedback.delete({ where: { id: found.feedback.id } })
  res.status(204).send()
})
