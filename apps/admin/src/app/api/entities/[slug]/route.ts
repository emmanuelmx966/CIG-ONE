import { handleEntityCreate, handleEntityList } from '@cig/core/server'

type Ctx = { params: Promise<{ slug: string }> }

export async function GET(req: Request, ctx: Ctx): Promise<Response> {
  const { slug } = await ctx.params
  return handleEntityList(req, 'admin', slug)
}

export async function POST(req: Request, ctx: Ctx): Promise<Response> {
  const { slug } = await ctx.params
  return handleEntityCreate(req, 'admin', slug)
}
