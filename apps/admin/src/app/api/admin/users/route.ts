import { handleAdminUserCreate, handleAdminUsers } from '@cig/core/server'

export async function GET(req: Request): Promise<Response> {
  return handleAdminUsers(req, 'admin')
}

export async function POST(req: Request): Promise<Response> {
  return handleAdminUserCreate(req, 'admin')
}
