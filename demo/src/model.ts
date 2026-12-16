export const samplePrompt = "I’m going to a friend’s wedding in New York, Friday to Sunday. I’d love to pack light."

export const categories = {
  tee: 'T-shirt', shirt: 'Dress shirt', trousers: 'Trousers', shorts: 'Shorts', formal: 'Formal outfit',
  jacket: 'Light jacket', coat: 'Warm coat', active: 'Activewear', swim: 'Swimwear', sleep: 'Sleepwear',
} as const
export type Category = keyof typeof categories
export const isCategory = (v: unknown): v is Category => typeof v === 'string' && v in categories

export const dressCodes = {
  casual: 'Casual', 'smart-casual': 'Smart casual', 'business-casual': 'Business casual',
  'business-formal': 'Business formal', formal: 'Formal', active: 'Active', beach: 'Beach',
} as const
export type DressCode = keyof typeof dressCodes
export const isDressCode = (v: unknown): v is DressCode => typeof v === 'string' && v in dressCodes

export type Item = { id: string, name: string, category: Category, photo?: string }
export type Ask = { question: string, yes: string, no: string, yesNote: string, noNote: string }
export type TripEvent = { id: string, title: string, date: string, dress: DressCode, optional?: boolean, ask?: Ask }
export type Place = { name: string, country?: string, admin1?: string, lat: number, lon: number }
export type Weather = { max: number, min: number, rain: number, code: number, source: 'forecast' | 'typical' | 'sample' }
/** weather: undefined = still loading, null = unavailable */
export type Trip = { destination: string, place?: Place, start: string, end: string, title: string, events: TripEvent[], weather?: Weather | null, notes?: string }
export type Occasion = { title: string, label: string, needs: Category[], dates: string[], optional?: boolean }

// Keep free-form text available for manual planning without sending it to city search.
export function tripInput(text: string) {
  const input = text.trim()
  const city = /^[\p{L}\p{M}.'’-]+(?:[ -][\p{L}\p{M}.'’-]+){0,4}(?:, *[\p{L} .'-]+)?$/u.test(input)
    && !/\b(i|i'm|i’m|we|my|to|for|from|on|in|with|going|trip|wedding|weekend|tomorrow|next)\b/i.test(input)
  return city ? { destination: input } : { destination: '', notes: input }
}

export const MAX_NIGHTS = 30
const pad = (n: number) => String(n).padStart(2, '0')
export const toDate = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const isIso = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && iso(toDate(s)) === s
export const today = () => iso(new Date())
export const addDays = (s: string, n: number) => { const d = toDate(s); d.setDate(d.getDate() + n); return iso(d) }
export const nightsBetween = (a: string, b: string) => Math.round((toDate(b).getTime() - toDate(a).getTime()) / 864e5)
export const tripDays = (t: Pick<Trip, 'start' | 'end'>) => { const out: string[] = []; for (let d = t.start; d <= t.end && out.length <= MAX_NIGHTS; d = addDays(d, 1)) out.push(d); return out }
const weekday = (s: string, weekday: 'short' | 'long') => toDate(s).toLocaleDateString('en-US', { weekday })
const monthDay = (s: string) => toDate(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
/** Weekday names while a trip fits in one week, calendar dates after that. */
export const dayLabel = (t: Trip, s: string, long = false) => nightsBetween(t.start, t.end) <= 6 ? weekday(s, long ? 'long' : 'short') : monthDay(s)

export function tripSummary(t: Trip) {
  const n = nightsBetween(t.start, t.end)
  const span = t.start === t.end ? dayLabel(t, t.start) : `${dayLabel(t, t.start)}–${dayLabel(t, t.end)}`
  return `${span} · ${n === 0 ? 'Day trip' : n === 1 ? '1 night' : `${n} nights`}${t.title ? ` · ${t.title}` : ''}`
}

export function weatherIcon(code: number) {
  return code <= 1 ? '☀' : code <= 3 ? '⛅' : code <= 48 ? '🌫' : code >= 95 ? '⛈' : (code >= 71 && code <= 77) || code === 85 || code === 86 ? '❄' : '🌧'
}
export function weatherSummary(w: Weather) {
  const feel = w.min < 5 ? 'Cold' : w.min < 15 ? 'Cool evenings' : w.max >= 25 ? 'Warm days' : 'Mild'
  return w.rain >= 50 ? `${feel} · Rain likely` : feel
}

const casualNeeds = (w?: Weather | null): Category[] => w && w.max >= 25 ? ['tee', 'shorts'] : ['tee', 'trousers']
const dressNeeds = (d: DressCode, w?: Weather | null): Category[] => ({
  casual: casualNeeds(w), 'smart-casual': ['shirt', 'trousers'], 'business-casual': ['shirt', 'trousers'],
  'business-formal': ['formal'], formal: ['formal'], active: ['active'], beach: ['swim', 'shorts'],
} as Record<DressCode, Category[]>)[d]

/** Tops and activewear get a fresh piece for each day they're worn (up to a week); everything else is reused. */
export const perDay: Category[] = ['tee', 'shirt', 'active']
export const MAX_FRESH = 7

/** A category recommendation never creates physical items. Each packed ID represents one piece. */
export function plan(trip: Trip, items: Item[], answers: Record<string, boolean>, packedIds: string[] = []) {
  const w = trip.weather, nights = nightsBetween(trip.start, trip.end)
  const travel = (title: string, date: string): Occasion => ({ title, label: `${dayLabel(trip, date, true)} · Casual`, needs: casualNeeds(w), dates: [date] })
  const occasions: Occasion[] = [trip.start === trip.end ? travel('Travel day', trip.start) : travel('Departure day', trip.start)]
  for (const e of [...trip.events].sort((a, b) => a.date.localeCompare(b.date)))
    if (!e.optional || answers[e.id]) occasions.push({ title: e.title, label: `${dayLabel(trip, e.date, true)} · ${dressCodes[e.dress]}`, needs: dressNeeds(e.dress, w), dates: [e.date] })
  const free = tripDays(trip).slice(1, -1).filter(d => !trip.events.some(e => e.date === d && (!e.optional || answers[e.id])))
  if (free.length) occasions.push({ title: free.length === 1 ? 'Free day' : 'Free days', label: `${free.length === 1 ? dayLabel(trip, free[0], true) : `${free.length} days`} · Casual`, needs: casualNeeds(w), dates: free })
  if (trip.start !== trip.end) occasions.push(travel('Return day', trip.end))
  if (nights > 0) occasions.push({ title: 'Nights', label: `${nights === 1 ? '1 night' : `${nights} nights`} · Sleepwear`, needs: ['sleep'], dates: [] })
  if (w && w.min < 5) occasions.push({ title: 'Cold days', label: `Warm layer · ${w.min}°C`, needs: ['coat'], dates: [] })
  else if (w && w.min < 15) occasions.push({ title: 'Cool evenings', label: `Optional layer · ${w.min}°C`, needs: ['jacket'], dates: [], optional: true })

  const needed = new Set(occasions.flatMap(o => o.needs))
  const rows = Array.from(needed, category => {
    const uses = occasions.filter(o => o.needs.includes(category))
    const optional = uses.every(o => o.optional)
    const dates = [...new Set(uses.flatMap(o => o.dates))].sort()
    const daily = perDay.includes(category)
    const target = daily ? Math.min(MAX_FRESH, Math.max(1, dates.length)) : 1
    const selected = items.filter(i => i.category === category).slice(0, target)
    const packed = selected.filter(i => packedIds.includes(i.id)).length
    const missing = target - selected.length
    // The first top covers the first day only. After a week, plan for laundry.
    const covers = (o: Occasion) => daily
      ? o.dates.every(d => dates.indexOf(d) % MAX_FRESH < selected.length)
      : missing === 0
    return { category, uses, optional, target, selected, packed, missing, covers, laundry: daily && dates.length > MAX_FRESH }
  })
  const required = rows.filter(row => !row.optional)
  const suggestions = rows.filter(row => row.optional)
  const pieces = rows.reduce((n, row) => n + row.selected.length, 0)
  const missing = required.reduce((n, row) => n + row.missing, 0)
  const target = required.reduce((n, row) => n + row.target, 0)
  return { occasions, rows, required, suggestions, pieces, missing, target }
}

export const caseLabel = (pieces: number, formalNeeded: boolean, formalPacked: boolean) =>
  !pieces ? 'Empty case' : formalNeeded && !formalPacked ? 'Estimate pending formalwear'
    : pieces <= 4 ? 'Room to spare' : pieces <= 8 ? (formalPacked ? 'Snug with formalwear' : 'Snug') : 'Too full for a cabin case'

// Sample wedding weekend: a fixed, offline scenario used for the walkthrough and usability tests.
export const sampleItems: Item[] = [{ id: 'photo-tee', name: 'Sage T-shirt', category: 'tee' }, { id: 'photo-trousers', name: 'Navy trousers', category: 'trousers' }]
export const savedJacket: Item = { id: 'saved-jacket', name: 'Everyday jacket', category: 'jacket' }
export function sampleTrip(): Trip {
  const now = new Date(), friday = addDays(iso(now), (5 - now.getDay() + 7) % 7)
  return {
    destination: 'New York City', start: friday, end: addDays(friday, 2), title: 'Wedding weekend',
    weather: { max: 18, min: 11, rain: 0, code: 0, source: 'sample' },
    events: [
      { id: 'dinner', title: 'Rehearsal dinner', date: friday, dress: 'business-casual', optional: true, ask: {
        question: 'Joining the rehearsal dinner on Friday night?', yes: 'Yes, dinner and ceremony', no: 'Just the ceremony',
        yesNote: 'Friday dinner added · We’ll reuse pieces for its business-casual dress code.',
        noNote: 'Saturday ceremony only · We’ll plan for formalwear and travel days.' } },
      { id: 'ceremony', title: 'Wedding ceremony', date: addDays(friday, 1), dress: 'formal' },
    ],
  }
}
export const blankTrip = (): Trip => ({ destination: '', start: today(), end: addDays(today(), 2), title: '', events: [] })

/** Random id that also works on plain-http LAN addresses, where crypto.randomUUID is unavailable. */
export const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('')
