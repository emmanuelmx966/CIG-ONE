import { handleAdminUserUpdate } from '@cig/core/server'

type Ctx = { params: Promise<{ id: string }> }

export async function PUT(req: Request, ctx: Ctx): Promise<Response> {
  const { id } = await ctx.params
  return handleAdminUserUpdate(req, 'admin', id)
}
