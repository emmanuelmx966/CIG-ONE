import { handleEntityDelete, handleEntityGet, handleEntityUpdate } from '@cig/core/server'

type Ctx = { params: Promise<{ slug: string; id: string }> }

export async function GET(req: Request, ctx: Ctx): Promise<Response> {
  const { slug, id } = await ctx.params
  return handleEntityGet(req, 'admin', slug, id)
}

export async function PUT(req: Request, ctx: Ctx): Promise<Response> {
  const { slug, id } = await ctx.params
  return handleEntityUpdate(req, 'admin', slug, id)
}

export async function DELETE(req: Request, ctx: Ctx): Promise<Response> {
  const { slug, id } = await ctx.params
  return handleEntityDelete(req, 'admin', slug, id)
}
