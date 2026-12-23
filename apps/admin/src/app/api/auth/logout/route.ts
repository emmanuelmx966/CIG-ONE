import { handleLogout } from '@cig/core/server'

export async function POST(req: Request): Promise<Response> {
  return handleLogout(req, 'admin')
}
