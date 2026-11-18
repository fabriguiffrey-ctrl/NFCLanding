import { SignJWT, jwtVerify } from 'jose'

import { env } from '../env.js'

const secret = new TextEncoder().encode(env.JWT_SECRET)

export type AuthUser = {
  id: string
  email: string
  name: string
  role: string
}

export async function signToken(user: AuthUser) {
  return new SignJWT({
    email: user.email,
    name: user.name,
    role: user.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret)
}

export async function verifyToken(token: string) {
  const { payload } = await jwtVerify(token, secret)
  if (!payload.sub) throw new Error('Invalid token payload')

  return {
    id: payload.sub,
    email: String(payload.email ?? ''),
    name: String(payload.name ?? ''),
    role: String(payload.role ?? 'OWNER'),
  } satisfies AuthUser
}
