import { handleBrandingAsset } from '@cig/core/server'

export async function GET(req: Request): Promise<Response> {
  return handleBrandingAsset(req, 'favicon')
}
