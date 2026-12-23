import { handleEntityTransition } from '@cig/core/server'

type Ctx = { params: Promise<{ slug: string; id: string }> }

export async function POST(req: Request, ctx: Ctx): Promise<Response> {
  const { slug, id } = await ctx.params
  return handleEntityTransition(req, 'admin', slug, id)
}
