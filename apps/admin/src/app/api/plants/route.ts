import { handleAdminPlants } from '@cig/core/server'

export async function GET(req: Request): Promise<Response> {
  return handleAdminPlants(req, 'admin')
}
