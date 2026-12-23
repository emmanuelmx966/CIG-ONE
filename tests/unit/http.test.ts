/**
 * JUSTIFICATION: the HTTP helper layer guards every API call — CSRF origin
 * checks, locale negotiation, JSON body limits and bilingual error bodies.
 * Pure logic, no database.
 */
import { describe, expect, it } from 'vitest'
import { ApiError, apiHandler, clientIp, errorResponse, getLocaleFromRequest, json, readJsonBody, requireSameOrigin } from '../../packages/core/src/server/http.ts'

function req(method: string, url: string, headers: Record<string, string> = {}, body?: string): Request {
  return new Request(url, { method, headers, body })
}

describe('requireSameOrigin (CSRF guard)', () => {
  const url = 'http://erp.local:8080/api/entities/items'

  it('allows safe methods without checks', () => {
    expect(() => requireSameOrigin(req('GET', url))).not.toThrow()
    expect(() => requireSameOrigin(req('HEAD', url))).not.toThrow()
  })

  it('allows same-origin mutations (Origin matches Host)', () => {
    expect(() => requireSameOrigin(req('POST', url, { origin: 'http://erp.local:8080', host: 'erp.local:8080' }))).not.toThrow()
  })

  it('rejects cross-origin mutations', () => {
    expect(() => requireSameOrigin(req('POST', url, { origin: 'http://evil.example', host: 'erp.local:8080' }))).toThrow(ApiError)
  })

  it('rejects cross-site sec-fetch-site without Origin', () => {
    expect(() => requireSameOrigin(req('POST', url, { 'sec-fetch-site': 'cross-site', host: 'erp.local:8080' }))).toThrow(ApiError)
  })

  it('allows non-browser clients (no Origin, no Sec-Fetch-Site)', () => {
    expect(() => requireSameOrigin(req('POST', url, { host: 'erp.local:8080' }))).not.toThrow()
  })

  it('rejects malformed Origin headers', () => {
    expect(() => requireSameOrigin(req('POST', url, { origin: 'not-a-url', host: 'erp.local:8080' }))).toThrow(ApiError)
  })
})

describe('getLocaleFromRequest', () => {
  it('prefers the locale cookie', () => {
    expect(getLocaleFromRequest(req('GET', 'http://x/', { cookie: 'cig_locale=en; other=1' }))).toBe('en')
    expect(getLocaleFromRequest(req('GET', 'http://x/', { cookie: 'cig_locale=es' }))).toBe('es')
  })
  it('falls back to accept-language then Spanish', () => {
    expect(getLocaleFromRequest(req('GET', 'http://x/', { 'accept-language': 'en-US,en' }))).toBe('en')
    expect(getLocaleFromRequest(req('GET', 'http://x/', { 'accept-language': 'fr-FR' }))).toBe('es')
    expect(getLocaleFromRequest(req('GET', 'http://x/'))).toBe('es')
  })
})

describe('clientIp', () => {
  it('takes the first hop of x-forwarded-for', () => {
    expect(clientIp(req('GET', 'http://x/', { 'x-forwarded-for': '10.0.0.9, 192.168.1.1' }))).toBe('10.0.0.9')
  })
  it('returns unknown without the header', () => {
    expect(clientIp(req('GET', 'http://x/'))).toBe('unknown')
  })
})

describe('readJsonBody', () => {
  it('parses valid JSON', async () => {
    const body = await readJsonBody<{ a: number }>(req('POST', 'http://x/', { 'content-type': 'application/json' }, '{"a":42}'))
    expect(body.a).toBe(42)
  })
  it('rejects invalid JSON with a 400 ApiError', async () => {
    await expect(readJsonBody(req('POST', 'http://x/', {}, 'no-json'))).rejects.toThrow(ApiError)
  })
  it('rejects bodies over the size limit with 413', async () => {
    const big = 'x'.repeat(2048)
    await expect(readJsonBody(req('POST', 'http://x/', {}), big, 1024)).rejects.toThrow(ApiError)
  })
})

describe('responses', () => {
  it('json() sets the content type', async () => {
    const res = json({ ok: true })
    expect(res.headers.get('content-type')).toContain('application/json')
    expect((await res.json() as { ok: boolean }).ok).toBe(true)
  })
  it('errorResponse() is bilingual', async () => {
    const es = errorResponse(403, 'error.forbidden', 'es')
    expect(es.status).toBe(403)
    expect((await es.json() as { message: string }).message).toBe('Acceso denegado.')
    const en = errorResponse(403, 'error.forbidden', 'en')
    expect((await en.json() as { message: string }).message).toBe('Access denied.')
  })
})

describe('apiHandler', () => {
  it('passes successful responses through', async () => {
    const handler = apiHandler(() => Promise.resolve(json({ ok: true })))
    const res = await handler(req('GET', 'http://x/'))
    expect(res.status).toBe(200)
  })
  it('maps ApiError to its status with a bilingual body', async () => {
    const handler = apiHandler(() => {
      throw new ApiError(404, 'entity.notFound')
    })
    const res = await handler(req('GET', 'http://x/'))
    expect(res.status).toBe(404)
    const body = (await res.json()) as { message: string }
    expect(body.message).toBe('Registro no encontrado.')
  })
  it('maps unknown errors to 500', async () => {
    const handler = apiHandler(() => {
      throw new Error('boom')
    })
    const res = await handler(req('GET', 'http://x/'))
    expect(res.status).toBe(500)
  })
})
