import { randomUUID } from 'node:crypto'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { Router } from 'express'
import { z } from 'zod'

import { prisma } from '../db.js'
import { param } from '../lib/params.js'
import { requireAuth } from '../middleware/auth.js'
import {
  UPLOAD_MAX_BYTES,
  UPLOAD_MIME_EXTENSIONS,
  buildImageUsage,
  detectImageMime,
  uploadDir,
} from '../lib/uploads.js'

const DATA_URL_PATTERN =
  /^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=]+)$/

const uploadSchema = z.object({
  businessId: z.string().trim().min(1),
  data: z.string().min(1),
  filename: z.string().trim().max(160).optional(),
})

export const uploadRouter = Router()

function resolveUploadPath(url: string): string | null {
  const relative = url.replace(/^\/api\/uploads\//, '')
  if (!relative || relative.includes('..')) return null
  const resolved = path.resolve(uploadDir, relative)
  if (!resolved.startsWith(`${uploadDir}${path.sep}`)) return null
  return resolved
}

uploadRouter.post('/', requireAuth, async (req, res, next) => {
  try {
    const parsed = uploadSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: 'Payload de imagen inválido' })
      return
    }

    const business = await prisma.business.findUnique({
      where: { id: parsed.data.businessId },
      select: { id: true, ownerId: true, extraImageSlots: true },
    })

    if (!business) {
      res.status(404).json({ error: 'Negocio no encontrado' })
      return
    }

    if (business.ownerId !== req.user?.id && req.user?.role !== 'ADMIN') {
      res.status(403).json({ error: 'No tenés permiso sobre este negocio' })
      return
    }

    const used = await prisma.media.count({
      where: { businessId: business.id },
    })
    const imageUsage = buildImageUsage(used, business.extraImageSlots)

    if (used >= imageUsage.limit) {
      res.status(409).json({
        error: `Alcanzaste el límite de ${imageUsage.limit} imágenes. Podés ampliarlo con costo.`,
        imageUsage,
      })
      return
    }

    const match = DATA_URL_PATTERN.exec(parsed.data.data)
    if (!match) {
      res.status(400).json({
        error: 'Formato no soportado. Usá PNG, JPG, WEBP o GIF.',
      })
      return
    }

    const buffer = Buffer.from(match[2] ?? '', 'base64')
    if (buffer.length === 0) {
      res.status(400).json({ error: 'La imagen está vacía' })
      return
    }

    if (buffer.length > UPLOAD_MAX_BYTES) {
      res.status(413).json({ error: 'La imagen supera el límite de 4 MB' })
      return
    }

    const mimeType = detectImageMime(buffer)
    const extension = mimeType ? UPLOAD_MIME_EXTENSIONS[mimeType] : null
    if (!mimeType || !extension) {
      res.status(400).json({ error: 'El archivo no es una imagen válida' })
      return
    }

    const businessDir = path.join(uploadDir, business.id)
    await mkdir(businessDir, { recursive: true })

    const fileName = `${randomUUID()}.${extension}`
    await writeFile(path.join(businessDir, fileName), buffer)

    const media = await prisma.media.create({
      data: {
        businessId: business.id,
        url: `/api/uploads/${business.id}/${fileName}`,
        fileName,
        mimeType,
        size: buffer.length,
      },
    })

    res.status(201).json({
      ...media,
      imageUsage: buildImageUsage(used + 1, business.extraImageSlots),
    })
  } catch (error) {
    next(error)
  }
})

uploadRouter.delete('/:mediaId', requireAuth, async (req, res, next) => {
  try {
    const media = await prisma.media.findUnique({
      where: { id: param(req, 'mediaId') },
      include: { business: { select: { id: true, ownerId: true } } },
    })

    if (!media) {
      res.status(404).json({ error: 'Imagen no encontrada' })
      return
    }

    if (media.business.ownerId !== req.user?.id && req.user?.role !== 'ADMIN') {
      res.status(403).json({ error: 'No tenés permiso sobre este negocio' })
      return
    }

    await prisma.media.delete({ where: { id: media.id } })

    const filePath = resolveUploadPath(media.url)
    if (filePath) {
      await unlink(filePath).catch(() => {})
    }

    const business = await prisma.business.findUnique({
      where: { id: media.businessId },
      select: { extraImageSlots: true },
    })
    const used = await prisma.media.count({
      where: { businessId: media.businessId },
    })

    res.json({
      imageUsage: buildImageUsage(used, business?.extraImageSlots ?? 0),
    })
  } catch (error) {
    next(error)
  }
})
