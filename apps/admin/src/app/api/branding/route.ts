import { handleBrandingGet, handleBrandingUpdate } from '@cig/core/server'

export async function GET(req: Request): Promise<Response> {
  return handleBrandingGet(req)
}

export async function POST(req: Request): Promise<Response> {
  return handleBrandingUpdate(req, 'admin')
}
