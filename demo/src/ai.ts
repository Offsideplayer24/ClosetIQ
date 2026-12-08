import { addDays, isCategory, isDressCode, isIso, MAX_NIGHTS, today, type Category, type DressCode } from './model'

// Calls the app's own /api endpoints, which hold the OpenAI key on the server.
// Any failure (offline file, no key, network) returns null so the app falls back to manual entry.
async function post(path: string, body: unknown, ms = 30000): Promise<any | null> {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), ms)
  try {
    const r = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal })
    return r.ok ? await r.json() : null
  } catch { return null } finally { clearTimeout(timer) }
}

export type ParsedTrip = { destination: string, start: string, end: string, title: string, events: { title: string, date: string, dress: DressCode, optional: boolean }[] }

export async function parseTrip(text: string): Promise<ParsedTrip | null> {
  const j = await post('/api/trip', { text, today: today() })
  if (!j || typeof j.destination !== 'string') return null
  let start = isIso(j.start) ? j.start : today()
  let end = isIso(j.end) && j.end >= start ? j.end : addDays(start, 2)
  if (end > addDays(start, MAX_NIGHTS)) end = addDays(start, MAX_NIGHTS)
  const events = (Array.isArray(j.events) ? j.events : []).filter((e: any) => typeof e?.title === 'string' && e.title.trim()).slice(0, 12)
    .map((e: any) => ({ title: e.title.trim().slice(0, 60), date: isIso(e.date) && e.date >= start && e.date <= end ? e.date : start,
      dress: isDressCode(e.dress) ? e.dress : 'casual', optional: e.optional === true }))
  return { destination: j.destination.trim().slice(0, 80), start, end, title: typeof j.title === 'string' ? j.title.trim().slice(0, 40) : '', events }
}

export async function recognizeClothes(image: string): Promise<{ name: string, category: Category }[] | null> {
  const j = await post('/api/clothes', { image })
  if (!j || !Array.isArray(j.items)) return null
  return j.items.filter((i: any) => typeof i?.name === 'string' && i.name.trim() && isCategory(i.category)).slice(0, 6)
    .map((i: any) => ({ name: i.name.trim().slice(0, 60), category: i.category }))
}
