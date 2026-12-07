import { Router } from 'express'

import { prisma } from '../db.js'
import { param } from '../lib/params.js'
import { loadBusiness, requireAuth } from '../middleware/auth.js'

export const notificationRouter = Router()

notificationRouter.use(requireAuth)

notificationRouter.get(
  '/businesses/:businessId/notifications',
  loadBusiness,
  async (req, res) => {
    const unreadOnly = req.query.unread === '1'
    const notifications = await prisma.notification.findMany({
      where: {
        businessId: param(req, 'businessId'),
        ...(unreadOnly ? { read: false } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })

    res.json({
      notifications,
      unread: notifications.filter((item) => !item.read).length,
    })
  }
)

notificationRouter.patch(
  '/notifications/:notificationId/read',
  async (req, res) => {
    const notification = await prisma.notification.findUnique({
      where: { id: param(req, 'notificationId') },
      include: { business: { select: { ownerId: true } } },
    })
    if (!notification) {
      res.status(404).json({ error: 'Notification not found' })
      return
    }
    if (notification.business.ownerId !== req.user?.id) {
      res.status(403).json({ error: 'Insufficient permissions' })
      return
    }

    const updated = await prisma.notification.update({
      where: { id: notification.id },
      data: { read: true },
    })
    res.json({ notification: updated })
  }
)

notificationRouter.post(
  '/businesses/:businessId/notifications/read-all',
  loadBusiness,
  async (req, res) => {
    await prisma.notification.updateMany({
      where: { businessId: param(req, 'businessId'), read: false },
      data: { read: true },
    })
    res.status(204).send()
  }
)
