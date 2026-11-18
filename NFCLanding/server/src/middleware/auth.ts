import type { NextFunction, Request, Response } from 'express'

import { prisma } from '../db.js'
import { verifyToken } from '../lib/auth.js'
import { param } from '../lib/params.js'

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing bearer token' })
    return
  }

  try {
    const payload = await verifyToken(header.slice(7))
    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: { id: true, email: true, name: true, role: true, status: true },
    })

    if (!user || user.status !== 'ACTIVE') {
      res.status(401).json({ error: 'User is not active' })
      return
    }

    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    }
    next()
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' })
  }
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' })
      return
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Insufficient permissions' })
      return
    }
    next()
  }
}

export async function loadBusiness(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const business = await prisma.business.findUnique({
    where: { id: param(req, 'businessId') },
    select: { id: true, slug: true, ownerId: true },
  })

  if (!business) {
    res.status(404).json({ error: 'Business not found' })
    return
  }

  if (req.user?.role !== 'ADMIN' && business.ownerId !== req.user?.id) {
    res.status(403).json({ error: 'Insufficient permissions' })
    return
  }

  req.business = business
  next()
}
