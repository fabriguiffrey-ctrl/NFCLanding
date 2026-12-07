import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { env } from '../env.js'

const serverRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../..'
)

export const uploadDir = path.resolve(serverRoot, env.UPLOAD_DIR)

export const UPLOAD_MAX_BYTES = 4 * 1024 * 1024

export const IMAGE_BASE_LIMIT = 5

export type ImageUsage = {
  used: number
  base: number
  extra: number
  limit: number
}

export function buildImageUsage(
  used: number,
  extraImageSlots = 0
): ImageUsage {
  const extra = Math.max(0, Math.trunc(extraImageSlots) || 0)
  return {
    used,
    base: IMAGE_BASE_LIMIT,
    extra,
    limit: IMAGE_BASE_LIMIT + extra,
  }
}

export const UPLOAD_MIME_EXTENSIONS: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
}

export const UPLOAD_ACCEPTED_MIME = Object.keys(UPLOAD_MIME_EXTENSIONS)

export function detectImageMime(buffer: Buffer): string | null {
  if (
    buffer.length >= 8 &&
    buffer
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return 'image/png'
  }

  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return 'image/jpeg'
  }

  if (buffer.length >= 6) {
    const signature = buffer.subarray(0, 6).toString('ascii')
    if (signature === 'GIF87a' || signature === 'GIF89a') {
      return 'image/gif'
    }
  }

  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp'
  }

  return null
}
