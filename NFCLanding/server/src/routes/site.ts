import { Router } from 'express'
import { z } from 'zod'

import { prisma } from '../db.js'
import { loadBusiness, requireAuth } from '../middleware/auth.js'
import { param } from '../lib/params.js'

const siteUpdateSchema = z.object({
  draft: z.unknown().optional(),
  config: z.unknown().optional(),
  publishStatus: z.enum(['draft', 'pending', 'published']).optional(),
})

const publishSchema = z.object({
  note: z.string().trim().max(280).default(''),
})

const SITE_STYLE_FONTS = ['poppins', 'lato', 'lora', 'space'] as const
const SITE_STYLE_PRESETS = ['original', 'academia', 'clasico', 'minimal'] as const
const SITE_STYLE_SHADOWS = ['cafe', 'academia', 'flat', 'deep'] as const

const siteStyleSchema = z.object({
  preset: z.enum(SITE_STYLE_PRESETS).default('original'),
  fontDisplay: z.enum(SITE_STYLE_FONTS).default('poppins'),
  fontBody: z.enum(SITE_STYLE_FONTS).default('poppins'),
  radius: z.number().int().min(0).max(48).default(28),
  spacing: z.number().min(0.7).max(1.4).default(1),
  surface: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default('#fffdf9'),
  canvas: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default('#f6f0e7'),
  shadow: z.enum(SITE_STYLE_SHADOWS).default('cafe'),
})

function styleFrom(value: unknown) {
  if (typeof value !== 'object' || value === null) return undefined
  return (value as { style?: unknown }).style
}

function hasInvalidStyle(...values: unknown[]) {
  return values.some((value) => {
    const style = styleFrom(value)
    return style !== undefined && !siteStyleSchema.safeParse(style).success
  })
}

export const siteRouter = Router()

siteRouter.use(requireAuth)

async function ensureSite(businessId: string) {
  const existing = await prisma.site.findUnique({ where: { businessId } })
  if (existing) return existing

  return prisma.site.create({
    data: { businessId, config: '{}', draft: '{}', publishStatus: 'draft' },
  })
}

siteRouter.get(
  '/businesses/:businessId/site',
  loadBusiness,
  async (req, res) => {
    const site = await ensureSite(param(req, 'businessId'))
    const versions = await prisma.siteVersion.findMany({
      where: { siteId: site.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    })

    res.json({
      site: {
        ...site,
        config: JSON.parse(site.config),
        draft: JSON.parse(site.draft),
        versions: versions.map((version) => ({
          ...version,
          config: JSON.parse(version.config),
        })),
      },
    })
  }
)

siteRouter.put(
  '/businesses/:businessId/site',
  loadBusiness,
  async (req, res) => {
    const parsed = siteUpdateSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid site payload' })
      return
    }
    if (hasInvalidStyle(parsed.data.draft, parsed.data.config)) {
      res.status(400).json({ error: 'Invalid site style' })
      return
    }

    const site = await ensureSite(param(req, 'businessId'))
    const data: {
      draft?: string
      config?: string
      publishStatus?: string
    } = {}

    if (parsed.data.draft !== undefined) {
      data.draft = JSON.stringify(parsed.data.draft)
      data.publishStatus = 'draft'
    }
    if (parsed.data.config !== undefined) {
      data.config = JSON.stringify(parsed.data.config)
    }
    if (parsed.data.publishStatus !== undefined) {
      data.publishStatus = parsed.data.publishStatus
    }

    const updated = await prisma.site.update({
      where: { id: site.id },
      data,
    })

    res.json({
      site: {
        ...updated,
        config: JSON.parse(updated.config),
        draft: JSON.parse(updated.draft),
      },
    })
  }
)

siteRouter.post(
  '/businesses/:businessId/site/publish',
  loadBusiness,
  async (req, res) => {
    const parsed = publishSchema.safeParse(req.body ?? {})
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid publish payload' })
      return
    }

    const site = await ensureSite(param(req, 'businessId'))
    const now = new Date()

    const [updated, version] = await prisma.$transaction([
      prisma.site.update({
        where: { id: site.id },
        data: {
          config: site.draft,
          publishStatus: 'published',
          publishedAt: now,
        },
      }),
      prisma.siteVersion.create({
        data: {
          siteId: site.id,
          config: site.draft,
          note: parsed.data.note,
          authorId: req.user?.id ?? null,
        },
      }),
    ])

    res.json({
      site: {
        ...updated,
        config: JSON.parse(updated.config),
        draft: JSON.parse(updated.draft),
      },
      version: { ...version, config: JSON.parse(version.config) },
    })
  }
)

siteRouter.get(
  '/businesses/:businessId/site/versions',
  loadBusiness,
  async (req, res) => {
    const site = await ensureSite(param(req, 'businessId'))
    const versions = await prisma.siteVersion.findMany({
      where: { siteId: site.id },
      orderBy: { createdAt: 'desc' },
    })

    res.json({
      versions: versions.map((version) => ({
        ...version,
        config: JSON.parse(version.config),
      })),
    })
  }
)

siteRouter.post(
  '/businesses/:businessId/site/versions/:versionId/restore',
  loadBusiness,
  async (req, res) => {
    const site = await ensureSite(param(req, 'businessId'))
    const version = await prisma.siteVersion.findFirst({
      where: { id: param(req, 'versionId'), siteId: site.id },
    })

    if (!version) {
      res.status(404).json({ error: 'Version not found' })
      return
    }

    const updated = await prisma.site.update({
      where: { id: site.id },
      data: { draft: version.config, publishStatus: 'draft' },
    })

    res.json({
      site: {
        ...updated,
        config: JSON.parse(updated.config),
        draft: JSON.parse(updated.draft),
      },
    })
  }
)
