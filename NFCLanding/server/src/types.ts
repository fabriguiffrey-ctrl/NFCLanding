import type { AuthUser } from './lib/auth.js'

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser
      business?: {
        id: string
        slug: string
        ownerId: string
      }
    }
  }
}

export {}
