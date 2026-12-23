/**
 * CIG ONE — HTTP request handlers shared by the web app (:8080) and the
 * admin panel (:8081). Thin, framework-free (Request → Response) functions
 * that the Next.js Route Handlers re-export.
 */
import type { SessionUser } from '../types.ts'
import { APP_VERSION } from '../version.ts'
import { translator } from '../i18n/index.ts'
import {
  ApiError,
  apiHandler,
  clientIp,
  getLocaleFromRequest,
  json,
  readJsonBody,
  requireSameOrigin,
} from './http.ts'
import {
  buildClearCookie,
  buildSessionCookie,
  destroySession,
  getSessionUser,
  parseSessionCookie,
  serializeCookie,
  type AppKind,
} from './session.ts'
import { canAccessPlant } from './rbac.ts'
import { changePassword, login } from './auth.ts'
import { createFirstAdmin, createUser, getSetupStatus, SetupError } from './setup.ts'
import { getBranding, updateBranding, getBrandingAsset, BrandingError, type BrandingUpdate } from './branding.ts'
import {
  createEntity,
  deleteEntity,
  getEntityRow,
  listEntities,
  requireEntityDef,
  transitionEntity,
  updateEntity,
  validationMessage,
} from './entities.ts'
import { generateReport, getReport } from './reports.ts'
import { hasPermission } from './rbac.ts'
import { query } from './db.ts'

function cookieSecure(): boolean {
  return process.env.COOKIE_SECURE === 'true'
}

async function requireUser(req: Request, app: AppKind): Promise<SessionUser> {
  const token = parseSessionCookie(req.headers.get('cookie'), app)
  if (token === null) throw new ApiError(401, 'error.unauthorized')
  const user = await getSessionUser(token, app)
  if (user === null) throw new ApiError(401, 'error.unauthorized')
  return user
}

async function requireAdmin(req: Request, app: AppKind): Promise<SessionUser> {
  const user = await requireUser(req, app)
  if (!user.isAdmin) throw new ApiError(403, 'error.forbidden')
  return user
}

// ---------------------------------------------------------------------------
// Entities
// ---------------------------------------------------------------------------

const RESERVED_QUERY_KEYS = new Set(['page', 'pageSize', 'q', 'plant_id'])

export function handleEntityList(req: Request, app: AppKind, slug: string): Promise<Response> {
  return apiHandler(async () => {
    const user = await requireUser(req, app)
    const def = requireEntityDef(slug)
    const url = new URL(req.url)
    const filters: Record<string, string> = {}
    for (const [key, value] of url.searchParams.entries()) {
      if (!RESERVED_QUERY_KEYS.has(key)) filters[key] = value
    }
    const result = await listEntities(user, def, {
      page: Number(url.searchParams.get('page') ?? '1') || 1,
      pageSize: Number(url.searchParams.get('pageSize') ?? '20') || 20,
      q: url.searchParams.get('q') ?? undefined,
      plantId: url.searchParams.get('plant_id'),
      filters,
    })
    return json(result)
  })(req)
}

export function handleEntityGet(req: Request, app: AppKind, slug: string, id: string): Promise<Response> {
  return apiHandler(async () => {
    const user = await requireUser(req, app)
    const def = requireEntityDef(slug)
    const row = await getEntityRow(user, def, id)
    return json({ row })
  })(req)
}

export function handleEntityCreate(req: Request, app: AppKind, slug: string): Promise<Response> {
  return apiHandler(async () => {
    requireSameOrigin(req)
    const user = await requireUser(req, app)
    const def = requireEntityDef(slug)
    const body = await readJsonBody<Record<string, unknown>>(req)
    const row = await createEntity(user, def, body, { app, ip: clientIp(req), locale: getLocaleFromRequest(req) })
    return json({ row }, { status: 201 })
  })(req)
}

export function handleEntityUpdate(req: Request, app: AppKind, slug: string, id: string): Promise<Response> {
  return apiHandler(async () => {
    requireSameOrigin(req)
    const user = await requireUser(req, app)
    const def = requireEntityDef(slug)
    const body = await readJsonBody<Record<string, unknown>>(req)
    const row = await updateEntity(user, def, id, body, { app, ip: clientIp(req), locale: getLocaleFromRequest(req) })
    return json({ row })
  })(req)
}

export function handleEntityDelete(req: Request, app: AppKind, slug: string, id: string): Promise<Response> {
  return apiHandler(async () => {
    requireSameOrigin(req)
    const user = await requireUser(req, app)
    const def = requireEntityDef(slug)
    await deleteEntity(user, def, id, { app, ip: clientIp(req) })
    return json({ ok: true })
  })(req)
}

export function handleEntityTransition(
  req: Request,
  app: AppKind,
  slug: string,
  id: string,
): Promise<Response> {
  return apiHandler(async () => {
    requireSameOrigin(req)
    const user = await requireUser(req, app)
    const def = requireEntityDef(slug)
    const body = await readJsonBody<{ to: string }>(req)
    const row = await transitionEntity(user, def, id, body.to, { app, ip: clientIp(req) })
    return json({ row })
  })(req)
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export function handleLogin(req: Request, app: AppKind): Promise<Response> {
  return apiHandler(async () => {
    requireSameOrigin(req)
    const body = await readJsonBody<{ email: string; password: string }>(req)
    const result = await login(body.email ?? '', body.password ?? '', app, {
      ip: clientIp(req),
      userAgent: req.headers.get('user-agent') ?? undefined,
    })
    if (!result.ok) {
      return json({ error: result.errorKey, message: translator(getLocaleFromRequest(req))(result.errorKey) }, { status: 401 })
    }
    const cookie = buildSessionCookie(app, result.token, cookieSecure())
    return json(
      { user: result.user },
      { headers: { 'set-cookie': serializeCookie(cookie) } },
    )
  })(req)
}

export function handleLogout(req: Request, app: AppKind): Promise<Response> {
  return apiHandler(async () => {
    requireSameOrigin(req)
    const token = parseSessionCookie(req.headers.get('cookie'), app)
    if (token !== null) {
      await destroySession(token, app)
    }
    const cookie = buildClearCookie(app, cookieSecure())
    return json({ ok: true }, { headers: { 'set-cookie': serializeCookie(cookie) } })
  })(req)
}

export function handleMe(req: Request, app: AppKind): Promise<Response> {
  return apiHandler(async () => {
    const user = await requireUser(req, app)
    return json({ user })
  })(req)
}

export function handlePasswordChange(req: Request, app: AppKind): Promise<Response> {
  return apiHandler(async () => {
    requireSameOrigin(req)
    const user = await requireUser(req, app)
    const token = parseSessionCookie(req.headers.get('cookie'), app)
    const body = await readJsonBody<{ currentPassword: string; newPassword: string }>(req)
    const result = await changePassword(
      user.id,
      body.currentPassword ?? '',
      body.newPassword ?? '',
      app,
      token ?? '',
    )
    if (!result.ok) {
      return json(
        { error: result.errorKey, message: translator(getLocaleFromRequest(req))(result.errorKey) },
        { status: 400 },
      )
    }
    return json({ ok: true })
  })(req)
}

// ---------------------------------------------------------------------------
// Setup wizard (first admin, from the browser)
// ---------------------------------------------------------------------------

export function handleSetupStatus(req: Request): Promise<Response> {
  return apiHandler(async () => {
    const status = await getSetupStatus()
    return json(status)
  })(req)
}

export function handleSetupAdmin(req: Request, app: AppKind): Promise<Response> {
  return apiHandler(async () => {
    requireSameOrigin(req)
    const status = await getSetupStatus()
    if (status.hasAdmin) {
      return json(
        { error: 'setup.alreadyDone', message: translator(getLocaleFromRequest(req))('setup.alreadyDone') },
        { status: 409 },
      )
    }
    const body = await readJsonBody<{ email: string; fullName: string; password: string; confirmPassword?: string }>(req)
    if (body.confirmPassword !== undefined && body.confirmPassword !== body.password) {
      return json(
        { error: 'auth.passwordMismatch', message: translator(getLocaleFromRequest(req))('auth.passwordMismatch') },
        { status: 400 },
      )
    }
    const created = await createFirstAdmin(
      { email: body.email ?? '', fullName: body.fullName ?? '', password: body.password ?? '' },
      { app, ip: clientIp(req) },
    )
    return json({ ok: true, email: created.email }, { status: 201 })
  })(req)
}

// ---------------------------------------------------------------------------
// Branding (dynamic visual customization from the browser)
// ---------------------------------------------------------------------------

export function handleBrandingGet(req: Request): Promise<Response> {
  return apiHandler(async () => {
    const branding = await getBranding()
    return json({ branding })
  })(req)
}

const HEX_KEYS = [
  'primaryColor',
  'secondaryColor',
  'accentColor',
  'backgroundColor',
  'surfaceColor',
  'foregroundColor',
] as const

export function handleBrandingUpdate(req: Request, app: AppKind): Promise<Response> {
  return apiHandler(async () => {
    requireSameOrigin(req)
    const user = await requireAdmin(req, app)
    const form = await req.formData()
    const update: BrandingUpdate = {}
    const appName = form.get('app_name')
    if (typeof appName === 'string') update.appName = appName
    for (const key of HEX_KEYS) {
      const value = form.get(key)
      if (typeof value === 'string' && value !== '') update[key] = value
    }
    const theme = form.get('theme_mode')
    if (theme === 'light' || theme === 'dark' || theme === 'system') update.themeMode = theme

    const logo = form.get('logo')
    if (logo instanceof File && logo.size > 0) {
      update.logo = { mime: logo.type, data: new Uint8Array(await logo.arrayBuffer()) }
    } else if (form.get('remove_logo') === '1') {
      update.logo = null
    }
    const favicon = form.get('favicon')
    if (favicon instanceof File && favicon.size > 0) {
      update.favicon = { mime: favicon.type, data: new Uint8Array(await favicon.arrayBuffer()) }
    } else if (form.get('remove_favicon') === '1') {
      update.favicon = null
    }

    try {
      const branding = await updateBranding(update, user.id)
      return json({ branding })
    } catch (err) {
      if (err instanceof BrandingError) {
        return json(
          { error: err.key, message: translator(getLocaleFromRequest(req))(err.key) },
          { status: 400 },
        )
      }
      throw err
    }
  })(req)
}

export function handleBrandingAsset(req: Request, kind: 'logo' | 'favicon'): Promise<Response> {
  return apiHandler(async () => {
    const asset = await getBrandingAsset(kind)
    if (asset === null) throw new ApiError(404, 'error.notFound')
    return new Response(new Uint8Array(asset.data), {
      headers: {
        'content-type': asset.mime,
        'cache-control': 'no-cache, must-revalidate',
      },
    })
  })(req)
}

// ---------------------------------------------------------------------------
// Version
// ---------------------------------------------------------------------------

export function handleVersion(req: Request): Promise<Response> {
  return apiHandler(async () => {
    let postgres: string | null = null
    try {
      const rows = await query<{ v: string }>('SELECT version() AS v')
      postgres = rows[0]?.v ?? null
    } catch {
      postgres = null
    }
    return json({
      name: 'CIG ONE',
      version: APP_VERSION,
      node: process.version,
      postgres,
    })
  })(req)
}

// ---------------------------------------------------------------------------
// Admin panel: users, roles, plants
// ---------------------------------------------------------------------------

export function handleAdminUsers(req: Request, app: AppKind): Promise<Response> {
  return apiHandler(async () => {
    await requireAdmin(req, app)
    const rows = await query(
      `SELECT u.id, u.email, u.full_name, u.locale, u.is_active, u.last_login_at,
              COALESCE(json_agg(r.code) FILTER (WHERE r.code IS NOT NULL), '[]') AS roles
       FROM users u
       LEFT JOIN user_roles ur ON ur.user_id = u.id
       LEFT JOIN roles r ON r.id = ur.role_id
       GROUP BY u.id ORDER BY u.email`,
    )
    return json({ users: rows })
  })(req)
}

export function handleAdminUserCreate(req: Request, app: AppKind): Promise<Response> {
  return apiHandler(async () => {
    requireSameOrigin(req)
    const admin = await requireAdmin(req, app)
    const body = await readJsonBody<{
      email: string
      fullName: string
      password: string
      roles?: string[]
      plants?: string[]
    }>(req)
    try {
      const created = await createUser(
        {
          email: body.email ?? '',
          fullName: body.fullName ?? '',
          password: body.password ?? '',
          roles: body.roles ?? [],
          plants: body.plants ?? [],
        },
        { userId: admin.id, app, ip: clientIp(req) },
      )
      return json({ ok: true, ...created }, { status: 201 })
    } catch (err) {
      if (err instanceof SetupError) {
        return json(
          { error: err.key, message: translator(getLocaleFromRequest(req))(err.key) },
          { status: 400 },
        )
      }
      throw err
    }
  })(req)
}

export function handleAdminUserUpdate(req: Request, app: AppKind, userId: string): Promise<Response> {
  return apiHandler(async () => {
    requireSameOrigin(req)
    const admin = await requireAdmin(req, app)
    const body = await readJsonBody<{
      fullName?: string
      isActive?: boolean
      locale?: string
      roles?: string[]
      plants?: string[]
    }>(req)
    if (body.fullName !== undefined || body.isActive !== undefined || body.locale !== undefined) {
      await query(
        `UPDATE users SET
           full_name = COALESCE($2, full_name),
           is_active = COALESCE($3, is_active),
           locale = COALESCE($4, locale)
         WHERE id = $1`,
        [userId, body.fullName ?? null, body.isActive ?? null, body.locale ?? null],
      )
    }
    if (body.roles !== undefined) {
      await query('DELETE FROM user_roles WHERE user_id = $1', [userId])
      if (body.roles.length > 0) {
        await query(
          `INSERT INTO user_roles (user_id, role_id)
           SELECT $1, r.id FROM roles r WHERE r.code = ANY($2)
           ON CONFLICT DO NOTHING`,
          [userId, body.roles],
        )
      }
    }
    if (body.plants !== undefined) {
      await query('DELETE FROM user_plants WHERE user_id = $1', [userId])
      if (body.plants.length > 0) {
        await query(
          `INSERT INTO user_plants (user_id, plant_id)
           SELECT $1, p.id FROM plants p WHERE p.id = ANY($2)
           ON CONFLICT DO NOTHING`,
          [userId, body.plants],
        )
      }
    }
    if (body.isActive === false) {
      await query('DELETE FROM sessions WHERE user_id = $1', [userId])
    }
    void admin
    return json({ ok: true })
  })(req)
}

export function handleAdminRoles(req: Request, app: AppKind): Promise<Response> {
  return apiHandler(async () => {
    await requireAdmin(req, app)
    const roles = await query(
      `SELECT r.id, r.code, r.name_es, r.name_en,
              COALESCE(json_agg(p.code) FILTER (WHERE p.code IS NOT NULL), '[]') AS permissions
       FROM roles r
       LEFT JOIN role_permissions rp ON rp.role_id = r.id
       LEFT JOIN permissions p ON p.id = rp.permission_id
       GROUP BY r.id ORDER BY r.code`,
    )
    return json({ roles })
  })(req)
}

export function handleAdminPlants(req: Request, app: AppKind): Promise<Response> {
  return apiHandler(async () => {
    await requireAdmin(req, app)
    const plants = await query(
      `SELECT p.id, p.code, p.name, p.city, p.timezone, p.is_active, c.code AS company_code
       FROM plants p JOIN companies c ON c.id = p.company_id
       ORDER BY p.code`,
    )
    return json({ plants })
  })(req)
}

export { validationMessage, requireEntityDef }

// ---------------------------------------------------------------------------
// Reports (PDF/CSV/XLSX, bilingual)
// ---------------------------------------------------------------------------

export function handleReport(req: Request, app: AppKind, reportId: string): Promise<Response> {
  return apiHandler(async () => {
    const user = await requireUser(req, app)
    const def = getReport(reportId)
    if (def === undefined) throw new ApiError(404, 'error.notFound')
    if (!hasPermission(user, `${def.moduleId}:read`)) throw new ApiError(403, 'error.forbidden')

    const url = new URL(req.url)
    const formatParam = url.searchParams.get('format') ?? 'csv'
    if (formatParam !== 'csv' && formatParam !== 'pdf' && formatParam !== 'xlsx') {
      throw new ApiError(400, 'error.badRequest')
    }
    const locale = url.searchParams.get('locale') === 'en' ? 'en' : 'es'
    const plantParam = url.searchParams.get('plant_id')
    const plantId = plantParam !== null && plantParam !== '' ? plantParam : null
    let plantCode: string | null = null
    if (plantId !== null) {
      if (!canAccessPlant(user, plantId)) throw new ApiError(403, 'error.forbidden')
      const rows = await query<{ code: string }>('SELECT code FROM plants WHERE id = $1', [plantId])
      plantCode = rows[0]?.code ?? null
    }
    const generated = await generateReport(def, {
      format: formatParam,
      locale,
      plantId,
      plantCode,
      userId: user.id,
    })
    return new Response(new Uint8Array(generated.body), {
      headers: {
        'content-type': generated.contentType,
        'content-disposition': `attachment; filename="${generated.filename}"`,
      },
    })
  })(req)
}
