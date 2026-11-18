import { hash } from 'bcryptjs'

import { prisma } from '../src/db.js'
import { env } from '../src/env.js'

const DAY = 24 * 60 * 60 * 1000
const DEMO_SLUG = 'cafe-central'

const POINTS = [
  {
    id: 'pt_mesa_1',
    publicId: 'mesa-1',
    name: 'Mesa 1',
    type: 'NFC',
    location: 'Salón principal',
    weight: 3,
  },
  {
    id: 'pt_mesa_2',
    publicId: 'mesa-2',
    name: 'Mesa 2',
    type: 'NFC',
    location: 'Salón principal',
    weight: 3,
  },
  {
    id: 'pt_mostrador',
    publicId: 'mostrador',
    name: 'Mostrador',
    type: 'QR',
    location: 'Entrada',
    weight: 2,
  },
  {
    id: 'pt_recepcion',
    publicId: 'recepcion',
    name: 'Recepción',
    type: 'NFC',
    location: 'Hall de entrada',
    weight: 2,
  },
  {
    id: 'pt_terraza',
    publicId: 'terraza',
    name: 'Terraza',
    type: 'NFC',
    location: 'Patio exterior',
    weight: 2,
  },
  {
    id: 'pt_vitrina',
    publicId: 'vitrina',
    name: 'Vitrina',
    type: 'QR',
    location: 'Frente del local',
    weight: 1,
    active: false,
  },
]

const MENU = [
  {
    id: 'mi_espresso',
    name: 'Espresso',
    description: 'Blend de la casa, notas a chocolate.',
    price: '$2.800',
  },
  {
    id: 'mi_flat_white',
    name: 'Flat white',
    description: 'Doble espresso con leche texturizada.',
    price: '$3.600',
  },
  {
    id: 'mi_cold_brew',
    name: 'Cold brew',
    description: 'Extracción en frío de 18 horas.',
    price: '$4.200',
  },
  {
    id: 'mi_medialuna',
    name: 'Medialuna de manteca',
    description: 'Recién horneada, receta de la casa.',
    price: '$1.900',
  },
]

const PROMOS = [
  {
    id: 'pr_2x1',
    title: '2x1 después de las 18 h',
    detail: 'En todos los cafés de filtro.',
  },
  {
    id: 'pr_postre',
    title: 'Postre + café',
    detail: '10% off mostrando esta pantalla.',
  },
]

type SeedPoint = (typeof POINTS)[number]

function pickPoint(): SeedPoint {
  const total = POINTS.reduce((sum, point) => sum + point.weight, 0)
  let target = Math.random() * total

  for (const point of POINTS) {
    target -= point.weight
    if (target <= 0) return point
  }

  return POINTS[0]!
}

function pickClickType() {
  const roll = Math.random()
  if (roll < 0.3) return 'whatsapp'
  if (roll < 0.5) return 'instagram'
  if (roll < 0.7) return 'review'
  if (roll < 0.85) return 'menu'
  if (roll < 0.95) return 'location'
  return 'call'
}

function buildEvents(businessId: string) {
  const events: {
    businessId: string
    pointId: string
    type: string
    source: string
    device: string
    ts: Date
  }[] = []
  const now = Date.now()
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  for (let day = 29; day >= 0; day -= 1) {
    const dayStart = today.getTime() - day * DAY
    const dayEnd = day === 0 ? now : dayStart + DAY - 1
    const growth = 0.65 + ((29 - day) / 29) * 0.75
    const count = Math.round((18 + Math.random() * 26) * growth)

    for (let index = 0; index < count; index += 1) {
      const point = pickPoint()
      const isClick = Math.random() < 0.38
      const ts = new Date(
        Math.round(dayStart + Math.random() * (dayEnd - dayStart))
      )

      events.push({
        businessId,
        pointId: point.id,
        type: isClick ? pickClickType() : 'view',
        source: 'nfc',
        device: Math.random() < 0.72 ? 'mobile' : 'desktop',
        ts,
      })
    }
  }

  return events
}

async function main() {
  const [adminPasswordHash, ownerPasswordHash] = await Promise.all([
    hash(env.ADMIN_PASSWORD, 12),
    hash(env.DEMO_PASSWORD, 12),
  ])

  const admin = await prisma.user.upsert({
    where: { email: env.ADMIN_EMAIL },
    update: {
      name: 'Administrador NFC',
      role: 'ADMIN',
      status: 'ACTIVE',
      passwordHash: adminPasswordHash,
    },
    create: {
      id: 'usr_admin',
      email: env.ADMIN_EMAIL,
      name: 'Administrador NFC',
      role: 'ADMIN',
      status: 'ACTIVE',
      passwordHash: adminPasswordHash,
    },
  })

  const owner = await prisma.user.upsert({
    where: { email: env.DEMO_EMAIL },
    update: {
      name: 'Dueño de Café Central',
      role: 'OWNER',
      status: 'ACTIVE',
      passwordHash: ownerPasswordHash,
    },
    create: {
      id: 'usr_demo',
      email: env.DEMO_EMAIL,
      name: 'Dueño de Café Central',
      role: 'OWNER',
      status: 'ACTIVE',
      passwordHash: ownerPasswordHash,
    },
  })

  const business = await prisma.business.upsert({
    where: { slug: DEMO_SLUG },
    update: {
      ownerId: owner.id,
      name: 'Café Central',
      category: 'Cafetería de especialidad',
      tagline: 'El mejor café de la ciudad, a un toque.',
      description:
        'Café de especialidad, pastelería artesanal y un espacio pensado para quedarte un rato más.',
      logoEmoji: '☕',
      brandColor: '#7a3dcf',
      phone: '+54 9 11 5555-1234',
      whatsapp: '5491155551234',
      instagram: 'cafecentral',
      address: 'Av. Corrientes 1234, CABA',
      hours: 'Lun a Dom · 8:00 a 20:00',
      reviewUrl:
        'https://www.google.com/maps/search/?api=1&query=cafe+central+buenos+aires',
      mapUrl:
        'https://www.google.com/maps/search/?api=1&query=cafe+central+buenos+aires',
      plan: 'PRO',
      status: 'ACTIVE',
    },
    create: {
      id: 'biz_cafe_central',
      ownerId: owner.id,
      slug: DEMO_SLUG,
      name: 'Café Central',
      category: 'Cafetería de especialidad',
      tagline: 'El mejor café de la ciudad, a un toque.',
      description:
        'Café de especialidad, pastelería artesanal y un espacio pensado para quedarte un rato más.',
      logoEmoji: '☕',
      brandColor: '#7a3dcf',
      phone: '+54 9 11 5555-1234',
      whatsapp: '5491155551234',
      instagram: 'cafecentral',
      address: 'Av. Corrientes 1234, CABA',
      hours: 'Lun a Dom · 8:00 a 20:00',
      reviewUrl:
        'https://www.google.com/maps/search/?api=1&query=cafe+central+buenos+aires',
      mapUrl:
        'https://www.google.com/maps/search/?api=1&query=cafe+central+buenos+aires',
      plan: 'PRO',
      status: 'ACTIVE',
    },
  })

  for (const point of POINTS) {
    await prisma.point.upsert({
      where: { publicId: point.publicId },
      update: {
        businessId: business.id,
        name: point.name,
        type: point.type,
        location: point.location,
        active: point.active ?? true,
      },
      create: {
        id: point.id,
        businessId: business.id,
        publicId: point.publicId,
        name: point.name,
        type: point.type,
        location: point.location,
        active: point.active ?? true,
      },
    })
  }

  for (const [index, item] of MENU.entries()) {
    await prisma.menuItem.upsert({
      where: { id: item.id },
      update: {
        businessId: business.id,
        name: item.name,
        description: item.description,
        price: item.price,
        sortOrder: index,
        active: true,
      },
      create: {
        id: item.id,
        businessId: business.id,
        name: item.name,
        description: item.description,
        price: item.price,
        sortOrder: index,
        active: true,
      },
    })
  }

  for (const promo of PROMOS) {
    await prisma.promo.upsert({
      where: { id: promo.id },
      update: {
        businessId: business.id,
        title: promo.title,
        detail: promo.detail,
        active: true,
      },
      create: {
        id: promo.id,
        businessId: business.id,
        title: promo.title,
        detail: promo.detail,
        active: true,
      },
    })
  }

  const eventCount = await prisma.event.count({
    where: { businessId: business.id },
  })

  if (eventCount === 0) {
    const events = buildEvents(business.id)
    await prisma.event.createMany({ data: events })
    console.log(`Seeded ${events.length} demo events.`)
  } else {
    console.log(`Skipped events seed (${eventCount} already exist).`)
  }

  const leadCount = await prisma.lead.count()

  if (leadCount === 0) {
    await prisma.lead.createMany({
      data: [
        {
          name: 'Mariana López',
          email: 'mariana@example.com',
          phone: '+54 9 11 5555-0101',
          businessType: 'Restaurante',
          message: 'Quiero probar los puntos NFC en dos sucursales.',
          status: 'NEW',
        },
        {
          name: 'Tomás Ruiz',
          email: 'tomas@example.com',
          phone: '+54 9 11 5555-0102',
          businessType: 'Barbería',
          message: 'Necesito una demo para mi local.',
          status: 'CONTACTED',
        },
        {
          name: 'Lucía Fernández',
          email: 'lucia@example.com',
          phone: '+54 9 11 5555-0103',
          businessType: 'Hotelería',
          message: 'Nos interesa integrar NFC con el menú del hotel.',
          status: 'NEW',
        },
      ],
    })
    console.log('Seeded 3 demo leads.')
  } else {
    console.log(`Skipped leads seed (${leadCount} already exist).`)
  }

  console.log('Seed completed.')
  console.log(`Admin: ${admin.email}`)
  console.log(`Owner: ${owner.email}`)
  console.log(`Business: ${business.name} (/b/${business.slug})`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
