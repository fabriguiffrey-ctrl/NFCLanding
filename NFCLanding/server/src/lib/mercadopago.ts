import { createHmac, timingSafeEqual } from 'node:crypto'

import { env } from '../env.js'

const MP_API = 'https://api.mercadopago.com'
const MP_AUTH = 'https://auth.mercadopago.com.ar/authorization'

export function mercadoPagoConfigured() {
  return Boolean(env.MP_CLIENT_ID && env.MP_CLIENT_SECRET)
}

export function mercadoPagoAuthUrl(state: string) {
  const url = new URL(MP_AUTH)
  url.searchParams.set('client_id', env.MP_CLIENT_ID)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('platform_id', 'mp')
  url.searchParams.set('state', state)
  url.searchParams.set('redirect_uri', env.MP_REDIRECT_URI)
  return url.toString()
}

async function mpRequest<T>(path: string, options: RequestInit = {}) {
  const response = await fetch(`${MP_API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })

  const data = (await response.json().catch(() => null)) as
    | (T & { message?: string; error?: string })
    | null

  if (!response.ok) {
    const error = new Error(
      data?.message || data?.error || `Mercado Pago respondio ${response.status}`
    )
    ;(error as Error & { status?: number }).status = response.status
    throw error
  }

  return data as T
}

export async function exchangeMercadoPagoCode(code: string) {
  return mpRequest<{
    access_token: string
    refresh_token?: string
    expires_in?: number
    user_id?: number | string
    live_mode?: boolean
    public_key?: string
  }>('/oauth/token', {
    method: 'POST',
    body: JSON.stringify({
      client_id: env.MP_CLIENT_ID,
      client_secret: env.MP_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
      redirect_uri: env.MP_REDIRECT_URI,
    }),
  })
}

export type MercadoPagoPreference = {
  id: string
  init_point: string
  sandbox_init_point?: string
}

export async function createMercadoPagoPreference(
  accessToken: string,
  payload: Record<string, unknown>
) {
  return mpRequest<MercadoPagoPreference>('/checkout/preferences', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(payload),
  })
}

export type MercadoPagoPayment = {
  id: number | string
  status: string
  status_detail?: string
  external_reference?: string
  transaction_amount?: number
  currency_id?: string
  date_approved?: string
  date_last_updated?: string
  collector_id?: number | string
  metadata?: Record<string, unknown>
  payment_method_id?: string
}

export async function getMercadoPagoPayment(
  accessToken: string,
  paymentId: string
) {
  return mpRequest<MercadoPagoPayment>(
    `/v1/payments/${encodeURIComponent(paymentId)}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  )
}

export function verifyMercadoPagoSignature(
  dataId: string,
  requestId: string,
  signature: string
) {
  if (!env.MP_WEBHOOK_SECRET) return env.NODE_ENV !== 'production'

  const parts = Object.fromEntries(
    signature
      .split(',')
      .map((part) => part.trim().split('='))
      .filter(([key, value]) => key && value)
  )
  const ts = parts.ts
  const v1 = parts.v1
  if (!ts || !v1) return false

  const manifest = `id:${dataId};request-id:${requestId};ts:${ts};`
  const expected = createHmac('sha256', env.MP_WEBHOOK_SECRET)
    .update(manifest)
    .digest('hex')

  const a = Buffer.from(v1)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}
