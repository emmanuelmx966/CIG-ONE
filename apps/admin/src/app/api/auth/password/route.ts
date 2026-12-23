import { handlePasswordChange } from '@cig/core/server'

export async function POST(req: Request): Promise<Response> {
  return handlePasswordChange(req, 'admin')
}
