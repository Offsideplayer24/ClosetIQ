// Server-side only: the OpenAI key never reaches the browser.
// Used by the Vite dev/preview server (vite.config.ts) and by the Vercel functions in api/.

export type Env = { OPENAI_API_KEY?: string, OPENAI_MODEL?: string }
type Result = { status: number, json: unknown }

const CATEGORIES = ['tee', 'shirt', 'trousers', 'shorts', 'formal', 'jacket', 'coat', 'active', 'swim', 'sleep']
const DRESS = ['casual', 'smart-casual', 'business-casual', 'business-formal', 'formal', 'active', 'beach']
const DEFAULT_MODEL = 'gpt-4.1-mini'
const MAX_TEXT = 1000, MAX_IMAGE = 3_000_000

const tripSchema = {
  type: 'object', additionalProperties: false, required: ['destination', 'start', 'end', 'title', 'events'],
  properties: {
    destination: { type: 'string', description: 'City or town, in English, without country unless needed' },
    start: { type: ['string', 'null'], description: 'Departure date, YYYY-MM-DD' },
    end: { type: ['string', 'null'], description: 'Return date, YYYY-MM-DD' },
    title: { type: 'string', description: 'Short trip label, e.g. "Wedding weekend", max 4 words' },
    events: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false, required: ['title', 'date', 'dress', 'optional'],
        properties: {
          title: { type: 'string' },
          date: { type: ['string', 'null'], description: 'YYYY-MM-DD' },
          dress: { type: 'string', enum: DRESS },
          optional: { type: 'boolean', description: 'True when the traveler is unsure they will attend' },
        },
      },
    },
  },
}

const clothesSchema = {
  type: 'object', additionalProperties: false, required: ['items'],
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false, required: ['name', 'category'],
        properties: { name: { type: 'string', description: 'Color + garment, e.g. "Navy chinos"' }, category: { type: 'string', enum: CATEGORIES } },
      },
    },
  },
}

async function chat(env: Env, messages: unknown[], name: string, schema: object) {
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.OPENAI_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ model: env.OPENAI_MODEL || DEFAULT_MODEL, messages, response_format: { type: 'json_schema', json_schema: { name, strict: true, schema } } }),
  })
  if (!r.ok) throw new Error(`OpenAI responded ${r.status}`)
  const j = await r.json()
  const content = j?.choices?.[0]?.message?.content
  if (typeof content !== 'string') throw new Error('OpenAI returned no content')
  return JSON.parse(content)
}

function tripMessages(text: string, today: string) {
  const weekday = new Date(`${today}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' })
  return [
    { role: 'system', content: [
      `You turn a traveler's trip description into structured data for a packing app. Today is ${weekday}, ${today}.`,
      'Resolve relative dates ("this weekend", "next Friday") against today. If no dates are given, use null.',
      'List only events the traveler mentions that need particular clothes (dinners, ceremonies, meetings, hikes, beach days). Do not list flights or travel days; the app adds them. Never invent events.',
      'Pick the dress code the traveler states; otherwise infer it: wedding ceremony = formal, rehearsal or nice dinner = business-casual, work meetings = business-casual, conference talk = smart-casual, hike or gym = active, beach or pool = beach, sightseeing = casual.',
      'Set optional to true only when the traveler sounds unsure whether they will attend.',
    ].join(' ') },
    { role: 'user', content: text },
  ]
}

function clothesMessages(image: string) {
  return [
    { role: 'system', content: [
      'You identify clothing items in a photo for a packing app. List each distinct garment that is clearly visible, at most 6. Ignore shoes, bags and accessories.',
      'Categories: tee = T-shirts, tank tops, casual tops; shirt = button-up, polo, blouse; trousers = jeans, chinos, slacks; shorts; formal = suit, dress, gown, blazer with matching trousers;',
      'jacket = light jacket, cardigan, sweater, hoodie; coat = winter coat, parka, trench; active = sportswear; swim = swimwear; sleep = pajamas, sleepwear. Return an empty list if no clothing is visible.',
    ].join(' ') },
    { role: 'user', content: [{ type: 'image_url', image_url: { url: image, detail: 'low' } }] },
  ]
}

const isDay = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s)

export async function handle(route: string, body: any, env: Env): Promise<Result> {
  if (route !== 'trip' && route !== 'clothes') return { status: 404, json: { error: 'Not found' } }
  if (!env.OPENAI_API_KEY) return { status: 503, json: { error: 'AI is not configured on this server' } }
  try {
    if (route === 'trip') {
      const text = typeof body?.text === 'string' ? body.text.trim() : ''
      if (!text || text.length > MAX_TEXT) return { status: 400, json: { error: `Send 1 to ${MAX_TEXT} characters of trip text` } }
      const today = isDay(body?.today) ? body.today : new Date().toISOString().slice(0, 10)
      return { status: 200, json: await chat(env, tripMessages(text, today), 'trip', tripSchema) }
    }
    const image = typeof body?.image === 'string' ? body.image : ''
    if (!/^data:image\/(jpeg|png|webp);base64,/.test(image) || image.length > MAX_IMAGE) return { status: 400, json: { error: 'Send one JPEG, PNG or WebP image under 2 MB' } }
    return { status: 200, json: await chat(env, clothesMessages(image), 'clothes', clothesSchema) }
  } catch (err) {
    console.error(`[closetiq] ${route} failed:`, err instanceof Error ? err.message : err)
    return { status: 502, json: { error: 'The AI request failed' } }
  }
}
