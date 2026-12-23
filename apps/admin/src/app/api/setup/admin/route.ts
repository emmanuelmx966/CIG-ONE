import { handleSetupAdmin } from '@cig/core/server'

export async function POST(req: Request): Promise<Response> {
  return handleSetupAdmin(req, 'admin')
}
