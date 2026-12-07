import { KHMER_WEEKDAYS } from '@/utils/khmerCalendar'

export interface CambodiaLocation {
  id: string
  nameKh: string
  nameEn: string
  lat: number
  lon: number
}

// All 25 official Capital & Provinces of Cambodia
export const CAMBODIA_LOCATIONS: CambodiaLocation[] = [
  { id: 'phnom-penh', nameKh: 'រាជធានីភ្នំពេញ', nameEn: 'Phnom Penh', lat: 11.5564, lon: 104.9282 },
  { id: 'siem-reap', nameKh: 'សៀមរាប', nameEn: 'Siem Reap', lat: 13.3633, lon: 103.8564 },
  { id: 'preah-sihanouk', nameKh: 'ព្រះសីហនុ', nameEn: 'Preah Sihanouk', lat: 10.6253, lon: 103.5234 },
  { id: 'battambang', nameKh: 'បាត់ដំបង', nameEn: 'Battambang', lat: 13.0957, lon: 103.2022 },
  { id: 'kampot', nameKh: 'កំពត', nameEn: 'Kampot', lat: 10.6104, lon: 104.1815 },
  { id: 'kep', nameKh: 'កែប', nameEn: 'Kep', lat: 10.4829, lon: 104.3167 },
  { id: 'kandal', nameKh: 'កណ្តាល', nameEn: 'Kandal', lat: 11.4833, lon: 104.95 },
  { id: 'kampong-cham', nameKh: 'កំពង់ចាម', nameEn: 'Kampong Cham', lat: 11.9934, lon: 105.4635 },
  { id: 'kampong-chhnang', nameKh: 'កំពង់ឆ្នាំង', nameEn: 'Kampong Chhnang', lat: 12.25, lon: 104.6667 },
  { id: 'kampong-speu', nameKh: 'កំពង់ស្ពឺ', nameEn: 'Kampong Speu', lat: 11.4533, lon: 104.5208 },
  { id: 'kampong-thom', nameKh: 'កំពង់ធំ', nameEn: 'Kampong Thom', lat: 12.7111, lon: 104.8887 },
  { id: 'koh-kong', nameKh: 'កោះកុង', nameEn: 'Koh Kong', lat: 11.6153, lon: 102.9838 },
  { id: 'kratie', nameKh: 'ក្រចេះ', nameEn: 'Kratie', lat: 12.4881, lon: 106.0188 },
  { id: 'mondulkiri', nameKh: 'មណ្ឌលគិរី', nameEn: 'Mondulkiri', lat: 12.4558, lon: 107.1881 },
  { id: 'banteay-meanchey', nameKh: 'បន្ទាយមានជ័យ', nameEn: 'Banteay Meanchey', lat: 13.5859, lon: 102.9737 },
  { id: 'pailin', nameKh: 'ប៉ៃលិន', nameEn: 'Pailin', lat: 12.8489, lon: 102.6093 },
  { id: 'pursat', nameKh: 'ពោធិ៍សាត់', nameEn: 'Pursat', lat: 12.5388, lon: 103.9192 },
  { id: 'prey-veng', nameKh: 'ព្រៃវែង', nameEn: 'Prey Veng', lat: 11.4868, lon: 105.3253 },
  { id: 'preah-vihear', nameKh: 'ព្រះវិហារ', nameEn: 'Preah Vihear', lat: 13.8073, lon: 104.9805 },
  { id: 'ratanakiri', nameKh: 'រតនគិរី', nameEn: 'Ratanakiri', lat: 13.7394, lon: 106.9873 },
  { id: 'stung-treng', nameKh: 'ស្ទឹងត្រែង', nameEn: 'Stung Treng', lat: 13.5259, lon: 105.9683 },
  { id: 'svay-rieng', nameKh: 'ស្វាយរៀង', nameEn: 'Svay Rieng', lat: 11.0879, lon: 105.7993 },
  { id: 'takeo', nameKh: 'តាកែវ', nameEn: 'Takeo', lat: 10.9908, lon: 104.785 },
  { id: 'tboung-khmum', nameKh: 'ត្បូងឃ្មុំ', nameEn: 'Tboung Khmum', lat: 11.8891, lon: 105.659 },
  { id: 'oddar-meanchey', nameKh: 'ឧត្តរមានជ័យ', nameEn: 'Oddar Meanchey', lat: 14.1818, lon: 103.5176 },
]

export type WeatherVisualKind =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'heavy-rain'
  | 'storm'

export interface WmoWeatherMeta {
  kind: WeatherVisualKind
  labelKh: string
  labelEn: string
}

export function describeWmoCode(code: number): WmoWeatherMeta {
  if (code === 0) {
    return { kind: 'clear', labelKh: 'មេឃស្រឡះល្អ', labelEn: 'Clear Sky' }
  }
  if (code === 1 || code === 2) {
    return { kind: 'partly-cloudy', labelKh: 'មានពពកតិចតួច', labelEn: 'Partly Cloudy' }
  }
  if (code === 3) {
    return { kind: 'cloudy', labelKh: 'មេឃមានពពកច្រើន', labelEn: 'Overcast' }
  }
  if (code === 45 || code === 48) {
    return { kind: 'fog', labelKh: 'មានអ័ព្ទ', labelEn: 'Foggy' }
  }
  if (code >= 51 && code <= 57) {
    return { kind: 'drizzle', labelKh: 'ភ្លៀងរលឹមស្រិចៗ', labelEn: 'Light Drizzle' }
  }
  if ((code >= 61 && code <= 63) || code === 80 || code === 81) {
    return { kind: 'rain', labelKh: 'ភ្លៀងធ្លាក់មធ្យម', labelEn: 'Rain Showers' }
  }
  if ((code >= 65 && code <= 67) || code === 82) {
    return { kind: 'heavy-rain', labelKh: 'ភ្លៀងធ្លាក់ខ្លាំង', labelEn: 'Heavy Rain' }
  }
  if (code >= 95) {
    return { kind: 'storm', labelKh: 'ភ្លៀងផ្គររន្ទះ', labelEn: 'Thunderstorm' }
  }
  return { kind: 'partly-cloudy', labelKh: 'អាកាសធាតុធម្មតា', labelEn: 'Fair Weather' }
}

export interface DailyForecastItem {
  dateIso: string
  dayShortKh: string
  isToday: boolean
  tempMaxC: number
  tempMinC: number
  rainProbPct: number
  meta: WmoWeatherMeta
}

export interface LiveWeatherForecast {
  currentTempC: number
  feelsLikeC: number
  humidityPct: number
  windKmh: number
  isDay: boolean
  currentMeta: WmoWeatherMeta
  todayMaxC: number
  todayMinC: number
  todayRainProbPct: number
  daily: DailyForecastItem[]
  fetchedAtLabel: string
}

interface OpenMeteoResponse {
  current?: {
    temperature_2m?: number
    relative_humidity_2m?: number
    apparent_temperature?: number
    is_day?: number
    weather_code?: number
    wind_speed_10m?: number
  }
  daily?: {
    time?: string[]
    weather_code?: number[]
    temperature_2m_max?: number[]
    temperature_2m_min?: number[]
    precipitation_probability_max?: number[]
  }
}

const forecastCache = new Map<string, { expiresAt: number; data: LiveWeatherForecast }>()
const CACHE_TTL_MS = 15 * 60 * 1000

function getWeekdayShortKh(isoDate: string, idx: number): string {
  if (idx === 0) return 'ថ្ងៃនេះ'
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate)
  if (!match) return ''
  const d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  const dow = d.getDay()
  return KHMER_WEEKDAYS[dow]?.shortKh ?? ''
}

export async function fetchCambodiaWeather(
  lat: number,
  lon: number,
  forceRefresh = false,
): Promise<LiveWeatherForecast> {
  const cacheKey = `${lat.toFixed(3)},${lon.toFixed(3)}`
  const nowMs = Date.now()
  if (!forceRefresh) {
    const cached = forecastCache.get(cacheKey)
    if (cached && cached.expiresAt > nowMs) {
      return cached.data
    }
  }

  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: 'Asia/Phnom_Penh',
    forecast_days: '5',
  })

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 10000)

  try {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    })

    if (!res.ok) {
      throw new Error(`Weather HTTP ${res.status}`)
    }

    const json = (await res.json()) as OpenMeteoResponse
    if (!json.current || !json.daily?.time?.length) {
      throw new Error('Incomplete weather payload')
    }

    const times = json.daily.time
    const codes = json.daily.weather_code ?? []
    const maxs = json.daily.temperature_2m_max ?? []
    const mins = json.daily.temperature_2m_min ?? []
    const probs = json.daily.precipitation_probability_max ?? []

    const daily: DailyForecastItem[] = times.slice(0, 5).map((iso, idx) => ({
      dateIso: iso,
      dayShortKh: getWeekdayShortKh(iso, idx),
      isToday: idx === 0,
      tempMaxC: Math.round(maxs[idx] ?? json.current?.temperature_2m ?? 0),
      tempMinC: Math.round(mins[idx] ?? json.current?.temperature_2m ?? 0),
      rainProbPct: Math.round(probs[idx] ?? 0),
      meta: describeWmoCode(codes[idx] ?? 0),
    }))

    const nowDate = new Date()
    const hh = String(nowDate.getHours()).padStart(2, '0')
    const mm = String(nowDate.getMinutes()).padStart(2, '0')

    const parsed: LiveWeatherForecast = {
      currentTempC: Math.round(json.current.temperature_2m ?? 0),
      feelsLikeC: Math.round(json.current.apparent_temperature ?? json.current.temperature_2m ?? 0),
      humidityPct: Math.round(json.current.relative_humidity_2m ?? 0),
      windKmh: Math.round(json.current.wind_speed_10m ?? 0),
      isDay: (json.current.is_day ?? 1) === 1,
      currentMeta: describeWmoCode(json.current.weather_code ?? 0),
      todayMaxC: daily[0]?.tempMaxC ?? Math.round(json.current.temperature_2m ?? 0),
      todayMinC: daily[0]?.tempMinC ?? Math.round(json.current.temperature_2m ?? 0),
      todayRainProbPct: daily[0]?.rainProbPct ?? 0,
      daily,
      fetchedAtLabel: `${hh}:${mm}`,
    }

    forecastCache.set(cacheKey, { expiresAt: nowMs + CACHE_TTL_MS, data: parsed })
    return parsed
  } finally {
    clearTimeout(timeout)
  }
}
