// Vercel function: POST /api/clothes — see api/trip.ts.
import { handle } from '../server/openai'
export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const r = await handle('clothes', body, process.env)
  return Response.json(r.json, { status: r.status })
}
