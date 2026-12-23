import { handleBrandingGet } from '@cig/core/server'

export async function GET(req: Request): Promise<Response> {
  return handleBrandingGet(req)
}
