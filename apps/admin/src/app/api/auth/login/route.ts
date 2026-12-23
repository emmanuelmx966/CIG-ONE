import { handleLogin } from '@cig/core/server'

export async function POST(req: Request): Promise<Response> {
  return handleLogin(req, 'admin')
}
