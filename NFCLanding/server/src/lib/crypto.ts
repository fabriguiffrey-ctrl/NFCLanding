import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from 'node:crypto'

import { env } from '../env.js'

function key() {
  return createHash('sha256').update(env.TOKEN_ENCRYPTION_KEY).digest()
}

export function encryptSecret(value: string) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key(), iv)
  const encrypted = Buffer.concat([
    cipher.update(value, 'utf8'),
    cipher.final(),
  ])
  const tag = cipher.getAuthTag()
  return [iv, tag, encrypted]
    .map((part) => part.toString('base64url'))
    .join('.')
}

export function decryptSecret(value: string) {
  const [ivPart, tagPart, dataPart] = value.split('.')
  if (!ivPart || !tagPart || !dataPart) {
    throw new Error('Invalid encrypted value')
  }

  const decipher = createDecipheriv(
    'aes-256-gcm',
    key(),
    Buffer.from(ivPart, 'base64url')
  )
  decipher.setAuthTag(Buffer.from(tagPart, 'base64url'))
  return Buffer.concat([
    decipher.update(Buffer.from(dataPart, 'base64url')),
    decipher.final(),
  ]).toString('utf8')
}

function signature(payload: string) {
  return createHmac('sha256', env.JWT_SECRET)
    .update(payload)
    .digest('base64url')
}

export function signState(payload: Record<string, unknown>) {
  const body = Buffer.from(
    JSON.stringify({
      ...payload,
      exp: Date.now() + 10 * 60 * 1000,
    })
  ).toString('base64url')
  return `${body}.${signature(body)}`
}

export function verifyState(state: string) {
  const [body, received] = state.split('.')
  if (!body || !received) return null

  const expected = signature(body)
  const a = Buffer.from(received)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null

  try {
    const payload = JSON.parse(
      Buffer.from(body, 'base64url').toString('utf8')
    ) as Record<string, unknown> & { exp?: number }
    if (!payload.exp || payload.exp < Date.now()) return null
    return payload
  } catch {
    return null
  }
}
