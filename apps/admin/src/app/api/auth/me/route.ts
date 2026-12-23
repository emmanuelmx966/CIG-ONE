import { handleMe } from '@cig/core/server'

export async function GET(req: Request): Promise<Response> {
  return handleMe(req, 'admin')
}
