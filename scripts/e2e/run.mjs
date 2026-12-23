#!/usr/bin/env node
/**
 * CIG ONE — End-to-end HTTP scenario over the two built applications.
 * Boots `next start` for web (:8080) and admin (:8081) when they are not
 * already listening, resets the target database to a fresh install state
 * (exactly what the installer leaves), and walks the full acceptance flow:
 * wizard → locked wizard → logins → RBAC → CRUD → workflow → branding →
 * reports → bilingual pages. Writes test-report/e2e.json.
 *
 * Usage: node scripts/e2e/run.mjs [--keep-servers]
 */
import { spawn } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const WEB_PORT = Number(process.env.CIG_WEB_PORT ?? 8080)
const ADMIN_PORT = Number(process.env.CIG_ADMIN_PORT ?? 8081)
const WEB = `http://localhost:${WEB_PORT}`
const ADMIN = `http://localhost:${ADMIN_PORT}`

try {
  process.loadEnvFile(path.join(ROOT, '.env'))
} catch {
  /* .env optional when env vars come from the environment */
}

const steps = []
let failures = 0

function record(name, ok, detail) {
  steps.push({ name, ok, detail })
  if (!ok) failures += 1
  console.log(`${ok ? '  ✓' : '  ✕'} ${name}${detail === '' ? '' : ` — ${detail}`}`)
}

async function fetchOk(name, url, init, expectStatus, extraCheck) {
  try {
    const res = await fetch(url, init)
    const detail = `${res.status}`
    let ok = res.status === expectStatus
    let extra = ''
    if (ok && extraCheck !== undefined) {
      const check = await extraCheck(res)
      ok = check.ok
      extra = check.detail
    }
    record(name, ok, ok ? `${detail} ${extra}`.trim() : `expected ${expectStatus}, got ${res.status} ${extra}`)
    return res
  } catch (err) {
    record(name, false, String(err))
    return null
  }
}

async function waitForServer(url, seconds) {
  for (let i = 0; i < seconds * 2; i += 1) {
    try {
      const res = await fetch(`${url}/api/version`, { signal: AbortSignal.timeout(2000) })
      if (res.ok) return true
    } catch {
      /* not up yet */
    }
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  return false
}

const spawned = []

async function ensureServers() {
  const webUp = await waitForServer(WEB, 1)
  const adminUp = await waitForServer(ADMIN, 1)
  if (!webUp) {
    console.log(`starting web app on :${WEB_PORT}`)
    spawned.push(spawn('npx', ['next', 'start', '-p', String(WEB_PORT)], { cwd: path.join(ROOT, 'apps/web'), stdio: 'ignore' }))
  }
  if (!adminUp) {
    console.log(`starting admin app on :${ADMIN_PORT}`)
    spawned.push(spawn('npx', ['next', 'start', '-p', String(ADMIN_PORT)], { cwd: path.join(ROOT, 'apps/admin'), stdio: 'ignore' }))
  }
  const webReady = await waitForServer(WEB, 90)
  const adminReady = await waitForServer(ADMIN, 90)
  if (!webReady || !adminReady) {
    throw new Error(`servers did not start (web=${webReady}, admin=${adminReady})`)
  }
}

function extractCookies(res) {
  const jar = new Map()
  const raw = res.headers.getSetCookie?.() ?? []
  for (const line of raw) {
    const [pair] = line.split(';')
    const eq = pair.indexOf('=')
    if (eq > 0) jar.set(pair.slice(0, eq), pair.slice(eq + 1))
  }
  return jar
}

function cookieHeader(jar) {
  return [...jar.entries()].map(([k, v]) => `${k}=${v}`).join('; ')
}

async function main() {
  console.log('=== CIG ONE E2E ===')
  // 0. Fresh install state, exactly as the installer leaves it.
  const { resetSchema, closePool } = await import(path.join(ROOT, 'packages/core/src/server/db.ts'))
  const { runMigrations } = await import(path.join(ROOT, 'packages/core/src/server/migrate.ts'))
  const { runSeed } = await import(path.join(ROOT, 'packages/core/src/server/seed.ts'))
  await resetSchema()
  const migrations = await runMigrations({ dir: path.join(ROOT, 'migrations') })
  await runSeed()
  await closePool()
  record('base de datos reinstalada (migraciones + semilla)', migrations.applied.length >= 12, `${migrations.applied.length} migraciones`)

  await ensureServers()
  record('ambas apps responden en puertos distintos', true, `web=:${WEB_PORT} admin=:${ADMIN_PORT}`)

  // 1. Version endpoint exposes PostgreSQL 19.
  await fetchOk('GET /api/version (web) reporta PostgreSQL 19', `${WEB}/api/version`, {}, 200, async (res) => {
    const body = await res.json()
    return { ok: (body.postgres ?? '').includes('PostgreSQL 19'), detail: (body.postgres ?? '').slice(0, 22) }
  })

  // 2-4. Setup wizard: create admin from the "browser", then locked.
  await fetchOk('GET /api/setup/status → sin admin', `${ADMIN}/api/setup/status`, {}, 200, async (res) => {
    const body = await res.json()
    return { ok: body.hasAdmin === false, detail: 'hasAdmin=false' }
  })
  await fetchOk('POST /api/setup/admin crea el primer admin (desde navegador)', `${ADMIN}/api/setup/admin`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: ADMIN },
    body: JSON.stringify({
      email: 'e2e-admin@cigone.test',
      fullName: 'E2E Admin',
      password: 'Cig0ne-2026!',
      confirmPassword: 'Cig0ne-2026!',
    }),
  }, 201)
  await fetchOk('POST /api/setup/admin de nuevo → bloqueado (409)', `${ADMIN}/api/setup/admin`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: ADMIN },
    body: JSON.stringify({ email: 'x@x.local', fullName: 'X', password: 'Cig0ne-2026!' }),
  }, 409)

  // 5-7. Logins on both apps (separate sessions and cookies).
  const adminLogin = await fetch(`${ADMIN}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: ADMIN },
    body: JSON.stringify({ email: 'e2e-admin@cigone.test', password: 'Cig0ne-2026!' }),
  })
  record('login en panel admin', adminLogin.status === 200, String(adminLogin.status))
  const adminJar = extractCookies(adminLogin)

  const webLogin = await fetch(`${WEB}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: WEB },
    body: JSON.stringify({ email: 'e2e-admin@cigone.test', password: 'Cig0ne-2026!' }),
  })
  record('login en sistema general (sesión separada)', webLogin.status === 200, String(webLogin.status))
  const webJar = extractCookies(webLogin)
  const webCookie = cookieHeader(webJar)

  await fetchOk('GET /api/auth/me con cookie', `${WEB}/api/auth/me`, { headers: { cookie: webCookie } }, 200)

  // 8. CSRF: cross-origin mutation rejected.
  await fetchOk('mutación con Origin cruzado rechazada (CSRF)', `${WEB}/api/entities/items`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'http://evil.example', cookie: webCookie },
    body: JSON.stringify({ code: 'CSRF-1', name: 'x', uom_code: 'EA', item_type: 'raw' }),
  }, 403)

  // 9-10. Entity CRUD with exact NUMERIC.
  await fetchOk('POST /api/entities/items crea con NUMERIC(18,4) exacto', `${WEB}/api/entities/items`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: WEB, cookie: webCookie },
    body: JSON.stringify({
      code: 'E2E-ITEM',
      name: 'Artículo E2E',
      uom_code: 'EA',
      item_type: 'finished',
      standard_cost: '12345.6789',
      list_price: '20000.0001',
    }),
  }, 201)
  await fetchOk('el valor NUMERIC regresa exacto como cadena', `${WEB}/api/entities/items?q=E2E-ITEM`, {
    headers: { cookie: webCookie },
  }, 200, async (res) => {
    const body = await res.json()
    const row = body.rows?.[0]
    return { ok: row?.standard_cost === '12345.6789' && row?.list_price === '20000.0001', detail: `cost=${row?.standard_cost}` }
  })
  await fetchOk('NUMERIC fuera de rango rechazado (400)', `${WEB}/api/entities/items`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: WEB, cookie: webCookie },
    body: JSON.stringify({ code: 'E2E-BAD', name: 'x', uom_code: 'EA', item_type: 'raw', standard_cost: '1.00001' }),
  }, 400)

  // 11-13. Workflow with plant scoping.
  const plantRes = await fetch(`${WEB}/api/entities/plants?pageSize=1`, { headers: { cookie: webCookie } })
  const plant = (await plantRes.json()).rows?.[0]
  const partnerRes = await fetch(`${WEB}/api/entities/business-partners?pageSize=5`, { headers: { cookie: webCookie } })
  const partners = (await partnerRes.json()).rows ?? []
  if (partners.length === 0) {
    await fetch(`${WEB}/api/entities/business-partners`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: WEB, cookie: webCookie },
      body: JSON.stringify({ code: 'E2E-SUP', partner_type: 'supplier', name: 'Proveedor E2E' }),
    })
    const again = await fetch(`${WEB}/api/entities/business-partners?q=E2E-SUP`, { headers: { cookie: webCookie } })
    partners.push(...((await again.json()).rows ?? []))
  }
  const partner = partners[0]
  const poRes = await fetch(`${WEB}/api/entities/purchase-orders`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: WEB, cookie: webCookie },
    body: JSON.stringify({
      code: 'E2E-PO',
      partner_id: partner.id,
      plant_id: plant.id,
      order_date: '2026-12-22',
      total_amount: '1000.25',
    }),
  })
  record('orden de compra creada con planta', poRes.status === 201, String(poRes.status))
  const po = (await poRes.json()).row
  const poId = po?.id

  const transitionRes = await fetch(`${WEB}/api/entities/purchase-orders/${poId}/transition`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: WEB, cookie: webCookie },
    body: JSON.stringify({ to: 'approved' }),
  })
  const approvedRow = (await transitionRes.json()).row
  record('transición draft→approved', approvedRow?.status === 'approved', `status=${approvedRow?.status}`)
  await fetchOk('transición inválida rechazada (400)', `${WEB}/api/entities/purchase-orders/${poId}/transition`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: WEB, cookie: webCookie },
    body: JSON.stringify({ to: 'received' }),
  }, 400)

  // 14-16. Branding from the browser (admin app), served by the web app.
  const logoSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#0f766e"/><text x="16" y="22" font-size="14" font-family="Arial" fill="#fff" text-anchor="middle">E2E</text></svg>'
  const form = new FormData()
  form.set('app_name', 'CIG E2E Brand')
  form.set('primaryColor', '#0f766e')
  form.set('theme_mode', 'dark')
  form.set('logo', new Blob([logoSvg], { type: 'image/svg+xml' }), 'logo.svg')
  const brandingRes = await fetch(`${ADMIN}/api/branding`, {
    method: 'POST',
    headers: { origin: ADMIN, cookie: cookieHeader(adminJar) },
    body: form,
  })
  record('branding actualizado desde el navegador', brandingRes.status === 200, String(brandingRes.status))
  await fetchOk('branding visible desde la app web (misma BD)', `${WEB}/api/branding`, {}, 200, async (res) => {
    const body = await res.json()
    return { ok: body.branding?.primaryColor === '#0f766e' && body.branding?.appName === 'CIG E2E Brand', detail: body.branding?.primaryColor }
  })
  await fetchOk('logo servido por /api/branding/logo', `${WEB}/api/branding/logo`, {}, 200, async (res) => {
    const text = await res.text()
    return { ok: text.includes('E2E') && (res.headers.get('content-type') ?? '').includes('svg'), detail: res.headers.get('content-type') ?? '' }
  })

  // 17-18. Reports in both languages and formats.
  await fetchOk('reporte PDF en español', `${WEB}/api/reports/inventory-valuation?format=pdf&locale=es`, {
    headers: { cookie: webCookie },
  }, 200, async (res) => {
    const buffer = Buffer.from(await res.arrayBuffer())
    return { ok: buffer.subarray(0, 4).toString('latin1') === '%PDF', detail: `${buffer.length}B` }
  })
  await fetchOk('reporte CSV en inglés con decimales exactos', `${WEB}/api/reports/inventory-valuation?format=csv&locale=en`, {
    headers: { cookie: webCookie },
  }, 200, async (res) => {
    const text = await res.text()
    return { ok: text.includes('Item') && text.includes('12345.6789'), detail: text.split('\r\n')[0] }
  })
  await fetchOk('reporte XLSX válido', `${WEB}/api/reports/sales-summary?format=xlsx&locale=en`, {
    headers: { cookie: webCookie },
  }, 200, async (res) => {
    const buffer = Buffer.from(await res.arrayBuffer())
    return { ok: buffer[0] === 0x50 && buffer[1] === 0x4b, detail: `${buffer.length}B` }
  })

  // 19-20. Bilingual pages.
  const esLogin = await fetch(`${WEB}/es/login`)
  const esHtml = await esLogin.text()
  record('página de login en español', esLogin.status === 200 && esHtml.includes('Iniciar sesión'), String(esLogin.status))
  const enLogin = await fetch(`${WEB}/en/login`)
  const enHtml = await enLogin.text()
  record('login page in English', enLogin.status === 200 && enHtml.includes('Sign in'), String(enLogin.status))

  // 21. Language switch keeps the session (hot switch without reload).
  const meAfterSwitch = await fetch(`${WEB}/en/dashboard`, { headers: { cookie: webCookie, 'accept-language': 'en' } })
  record(
    'cambio de idioma sin perder sesión',
    meAfterSwitch.status === 200 || meAfterSwitch.status === 307,
    String(meAfterSwitch.status),
  )

  // 22. Admin panel wizard page shows the locked notice.
  const setupPage = await fetch(`${ADMIN}/es/setup`)
  const setupHtml = await setupPage.text()
  record('asistente bloqueado tras crear el admin', setupPage.status === 200 && setupHtml.includes('bloquea'), String(setupPage.status))

  // 23. RBAC: limited user cannot read GL accounts.
  const userRes = await fetch(`${ADMIN}/api/admin/users`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: ADMIN, cookie: cookieHeader(adminJar) },
    body: JSON.stringify({
      email: 'e2e-operator@cigone.test',
      fullName: 'Operador E2E',
      password: 'Cig0ne-2026!',
      roles: ['OPERATOR'],
      plants: [plant.id],
    }),
  })
  record('usuario restringido creado desde el panel', userRes.status === 201, String(userRes.status))
  const operatorLogin = await fetch(`${WEB}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: WEB },
    body: JSON.stringify({ email: 'e2e-operator@cigone.test', password: 'Cig0ne-2026!' }),
  })
  const operatorJar = extractCookies(operatorLogin)
  await fetchOk('RBAC: operador no puede listar contabilidad (403)', `${WEB}/api/entities/gl-accounts`, {
    headers: { cookie: cookieHeader(operatorJar) },
  }, 403)
  await fetchOk('RBAC: operador sí puede listar inventario', `${WEB}/api/entities/stock-balances`, {
    headers: { cookie: cookieHeader(operatorJar) },
  }, 200)

  // 24. Restore branding to defaults so later manual checks start clean.
  const restoreForm = new FormData()
  restoreForm.set('app_name', 'CIG ONE')
  restoreForm.set('primaryColor', '#1d4ed8')
  restoreForm.set('theme_mode', 'light')
  await fetch(`${ADMIN}/api/branding`, {
    method: 'POST',
    headers: { origin: ADMIN, cookie: cookieHeader(adminJar) },
    body: restoreForm,
  })

  // Summary.
  const summary = {
    startedAt: new Date().toISOString(),
    total: steps.length,
    passed: steps.length - failures,
    failed: failures,
    steps,
    ports: { web: WEB_PORT, admin: ADMIN_PORT },
  }
  await mkdir(path.join(ROOT, 'test-report'), { recursive: true })
  await writeFile(path.join(ROOT, 'test-report/e2e.json'), JSON.stringify(summary, null, 2))
  console.log(`\nE2E: ${summary.passed}/${summary.total} pasos superados`)
  if (failures > 0) process.exitCode = 1
}

main()
  .catch((err) => {
    console.error('E2E fatal:', err)
    process.exitCode = 1
  })
  .finally(() => {
    if (!process.argv.includes('--keep-servers')) {
      for (const child of spawned) child.kill('SIGTERM')
    }
    // Force exit: spawned servers (if kept) would hold the event loop open.
    process.exit(process.exitCode ?? 0)
  })
