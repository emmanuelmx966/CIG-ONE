import { handleReport } from '@cig/core/server'

type Ctx = { params: Promise<{ reportId: string }> }

export async function GET(req: Request, ctx: Ctx): Promise<Response> {
  const { reportId } = await ctx.params
  return handleReport(req, 'web', reportId)
}
