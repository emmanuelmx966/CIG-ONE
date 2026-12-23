/**
 * CIG ONE — HTTP helpers for Route Handlers: JSON responses, bilingual
 * API errors, CSRF origin verification and request utilities.
 * Framework-free (standard Request/Response), works in Next 16 handlers.
 */
import type { DictionaryKey } from '../i18n/es.ts'
import type { Locale } from '../types.ts'
import { LOCALE_COOKIE, normalizeLocale, translator } from '../i18n/index.ts'

export class ApiError extends Error {
  readonly status: number
  readonly messageKey: DictionaryKey
  readonly details: unknown
  constructor(status: number, messageKey: DictionaryKey, details: unknown = undefined) {
    super(messageKey)
    this.status = status
    this.messageKey = messageKey
    this.details = details
  }
}

export function json(data: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: { 'content-type': 'application/json; charset=utf-8', ...(init.headers ?? {}) },
  })
}

export function errorResponse(status: number, messageKey: DictionaryKey, locale: Locale): Response {
  return json({ error: messageKey, message: translator(locale)(messageKey) }, { status })
}

export function getLocaleFromRequest(req: Request): Locale {
  const cookie = req.headers.get('cookie')
  if (cookie !== null) {
    for (const part of cookie.split(';')) {
      const trimmed = part.trim()
      if (trimmed.startsWith(`${LOCALE_COOKIE}=`)) {
        return normalizeLocale(decodeURIComponent(trimmed.slice(LOCALE_COOKIE.length + 1)))
      }
    }
  }
  const header = req.headers.get('accept-language')
  if (header !== null && (header.toLowerCase().startsWith('en') || header.includes(',en'))) {
    return 'en'
  }
  return 'es'
}

export function clientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded !== null && forwarded !== '') {
    return forwarded.split(',')[0]?.trim() ?? 'unknown'
  }
  return 'unknown'
}

/**
 * CSRF protection for mutations: when the browser sends an Origin header it
 * must match the request Host (SameSite=Lax covers the remaining cases).
 * Non-browser clients without Origin are allowed — they authenticate with
 * the session cookie just the same.
 */
export function requireSameOrigin(req: Request): void {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return
  const origin = req.headers.get('origin')
  if (origin === null || origin === '') {
    const site = req.headers.get('sec-fetch-site')
    if (site !== null && site !== 'same-origin' && site !== 'none') {
      throw new ApiError(403, 'error.csrf')
    }
    return
  }
  const host = req.headers.get('host')
  let originHost: string
  try {
    originHost = new URL(origin).host
  } catch {
    throw new ApiError(403, 'error.csrf')
  }
  if (host === null || originHost !== host) {
    throw new ApiError(403, 'error.csrf')
  }
}

export async function readJsonBody<T>(req: Request, maxBytes = 1024 * 1024): Promise<T> {
  const text = await req.text()
  if (text.length > maxBytes) throw new ApiError(413, 'error.badRequest')
  try {
    return JSON.parse(text) as T
  } catch {
    throw new ApiError(400, 'error.badRequest')
  }
}

/** Wraps a Route Handler with error handling + bilingual error bodies. */
export function apiHandler(
  handler: (req: Request) => Promise<Response>,
): (req: Request) => Promise<Response> {
  return async (req: Request) => {
    try {
      return await handler(req)
    } catch (err) {
      const locale = getLocaleFromRequest(req)
      if (err instanceof ApiError) {
        return json(
          { error: err.messageKey, message: translator(locale)(err.messageKey), details: err.details },
          { status: err.status },
        )
      }
      console.error(
        JSON.stringify({
          level: 'error',
          message: 'api unhandled error',
          path: new URL(req.url).pathname,
          error: String(err),
        }),
      )
      return errorResponse(500, 'error.server', locale)
    }
  }
}
