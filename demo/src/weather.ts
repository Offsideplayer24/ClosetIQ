import { addDays, today, type Place, type Weather } from './model'

// Open-Meteo: free, no API key. Forecasts reach about 16 days ahead; later trips use last year's weather as a typical estimate.
async function getJson(url: string) {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return r.json()
}

export async function searchPlaces(name: string): Promise<Place[]> {
  if (name.trim().length < 2) return []
  const j = await getJson(`https://geocoding-api.open-meteo.com/v1/search?count=5&language=en&format=json&name=${encodeURIComponent(name.trim())}`)
  return (j.results ?? []).map((x: any) => ({ name: x.name, country: x.country, admin1: x.admin1, lat: x.latitude, lon: x.longitude }))
}

export const placeLabel = (p: Place) => [p.name, p.admin1 !== p.name ? p.admin1 : undefined, p.country].filter(Boolean).join(', ')

const shiftYear = (s: string, n: number) => `${Number(s.slice(0, 4)) + n}${s.slice(4)}`.replace(/-02-29$/, '-02-28')

export async function getWeather(p: Place, start: string, end: string): Promise<Weather> {
  const now = today(), loc = `latitude=${p.lat}&longitude=${p.lon}&timezone=auto`
  const daily = 'temperature_2m_max,temperature_2m_min,weather_code'
  const forecast = start >= addDays(now, -60) && end <= addDays(now, 15)
  let s = start, e = end
  while (!forecast && e >= addDays(now, -7)) { s = shiftYear(s, -1); e = shiftYear(e, -1) }
  const j = forecast
    ? await getJson(`https://api.open-meteo.com/v1/forecast?${loc}&daily=${daily},precipitation_probability_max&start_date=${s}&end_date=${e}`)
    : await getJson(`https://archive-api.open-meteo.com/v1/archive?${loc}&daily=${daily},precipitation_sum&start_date=${s}&end_date=${e}`)
  const d = j.daily, nums = (k: string) => (d?.[k] ?? []).filter((v: unknown) => typeof v === 'number') as number[]
  const max = nums('temperature_2m_max'), min = nums('temperature_2m_min'), codes = nums('weather_code')
  if (!max.length || !min.length) throw new Error('No weather data')
  const rain = forecast
    ? Math.max(0, ...nums('precipitation_probability_max'))
    : Math.round(100 * nums('precipitation_sum').filter(v => v >= 1).length / Math.max(1, max.length))
  return { max: Math.round(Math.max(...max)), min: Math.round(Math.min(...min)), rain, code: Math.max(0, ...codes), source: forecast ? 'forecast' : 'typical' }
}
