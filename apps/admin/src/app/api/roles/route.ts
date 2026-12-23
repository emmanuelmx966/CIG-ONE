import { handleAdminRoles } from '@cig/core/server'

export async function GET(req: Request): Promise<Response> {
  return handleAdminRoles(req, 'admin')
}
