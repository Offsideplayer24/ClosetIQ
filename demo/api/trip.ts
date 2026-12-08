// Vercel function: POST /api/trip — set OPENAI_API_KEY (and optionally OPENAI_MODEL) in the project's environment variables.
import { handle } from '../server/openai'
export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const r = await handle('trip', body, process.env)
  return Response.json(r.json, { status: r.status })
}
