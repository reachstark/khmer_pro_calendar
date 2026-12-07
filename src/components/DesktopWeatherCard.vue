<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, type Component } from 'vue'
import {
  Sun,
  Moon,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudLightning,
  Droplets,
  Wind,
  Umbrella,
  RefreshCw,
  LocateFixed,
  MapPin,
} from 'lucide-vue-next'
import { toKhmerNumber } from '@/utils/khmerCalendar'
import {
  CAMBODIA_LOCATIONS,
  fetchCambodiaWeather,
  type LiveWeatherForecast,
  type WeatherVisualKind,
} from '@/utils/cambodiaWeather'

const LOCATION_STORAGE_KEY = 'khmer_calendar_weather_location'
const GPS_COORDS_STORAGE_KEY = 'khmer_calendar_weather_gps_coords'

const isDesktop = ref(typeof window !== 'undefined' ? window.innerWidth >= 1024 : false)
const selectedLocationId = ref<string>('phnom-penh')
const gpsCoords = ref<{ lat: number; lon: number } | null>(null)

const forecast = ref<LiveWeatherForecast | null>(null)
const isLoading = ref<boolean>(false)
const isLocatingGps = ref<boolean>(false)
const errorMessage = ref<string | null>(null)

const activeLocation = computed(() => {
  if (selectedLocationId.value === 'gps' && gpsCoords.value) {
    return {
      id: 'gps',
      nameKh: 'ទីតាំងបច្ចុប្បន្ន',
      nameEn: 'Current GPS',
      lat: gpsCoords.value.lat,
      lon: gpsCoords.value.lon,
    }
  }
  return (
    CAMBODIA_LOCATIONS.find((loc) => loc.id === selectedLocationId.value) ??
    CAMBODIA_LOCATIONS[0]!
  )
})

function resolveWeatherIcon(kind: WeatherVisualKind, isDay = true): Component {
  switch (kind) {
    case 'clear':
      return isDay ? Sun : Moon
    case 'partly-cloudy':
      return CloudSun
    case 'cloudy':
      return Cloud
    case 'fog':
      return CloudFog
    case 'drizzle':
      return CloudDrizzle
    case 'rain':
    case 'heavy-rain':
      return CloudRain
    case 'storm':
      return CloudLightning
  }
}

function resolveIconColorClass(kind: WeatherVisualKind, isDay = true): string {
  switch (kind) {
    case 'clear':
      return isDay
        ? 'text-amber-500 dark:text-amber-400'
        : 'text-indigo-500 dark:text-indigo-300'
    case 'partly-cloudy':
      return 'text-amber-600 dark:text-amber-300'
    case 'drizzle':
    case 'rain':
    case 'heavy-rain':
      return 'text-sky-600 dark:text-sky-400'
    case 'storm':
      return 'text-amber-600 dark:text-amber-400'
    case 'cloudy':
    case 'fog':
    default:
      return 'text-slate-500 dark:text-slate-300'
  }
}

async function loadWeather(forceRefresh = false) {
  if (!isDesktop.value) return
  const loc = activeLocation.value
  isLoading.value = true
  errorMessage.value = null

  try {
    forecast.value = await fetchCambodiaWeather(loc.lat, loc.lon, forceRefresh)
  } catch {
    errorMessage.value = `មិនអាចទាញយកទិន្នន័យអាកាសធាតុសម្រាប់ ${loc.nameKh} បានទេ។ សូមពិនិត្យអ៊ីនធឺណិត រួចសាកល្បងម្តងទៀត។`
  } finally {
    isLoading.value = false
  }
}

function handleUseMyLocation() {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    errorMessage.value = 'កម្មវិធីរុករកនេះមិនគាំទ្រការកំណត់ទីតាំង GPS ទេ។'
    return
  }

  isLocatingGps.value = true
  errorMessage.value = null

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      isLocatingGps.value = false
      const coords = {
        lat: Number(pos.coords.latitude.toFixed(4)),
        lon: Number(pos.coords.longitude.toFixed(4)),
      }
      gpsCoords.value = coords
      localStorage.setItem(GPS_COORDS_STORAGE_KEY, JSON.stringify(coords))
      selectedLocationId.value = 'gps'
      localStorage.setItem(LOCATION_STORAGE_KEY, 'gps')
      void loadWeather(true)
    },
    () => {
      isLocatingGps.value = false
      errorMessage.value =
        'មិនអាចចូលប្រើទីតាំង GPS បានទេ។ សូមអនុញ្ញាតសិទ្ធិទីតាំង ឬជ្រើសរើសរាជធានី-ខេត្តពីបញ្ជី។'
    },
    { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
  )
}

function handleLocationSelectChange() {
  localStorage.setItem(LOCATION_STORAGE_KEY, selectedLocationId.value)
  void loadWeather(false)
}

function handleResize() {
  const nextDesktop = window.innerWidth >= 1024
  const becameDesktop = !isDesktop.value && nextDesktop
  isDesktop.value = nextDesktop
  if (becameDesktop && !forecast.value && !isLoading.value) {
    void loadWeather(false)
  }
}

watch(selectedLocationId, () => {
  localStorage.setItem(LOCATION_STORAGE_KEY, selectedLocationId.value)
})

onMounted(() => {
  const savedLoc = localStorage.getItem(LOCATION_STORAGE_KEY)
  const savedGpsRaw = localStorage.getItem(GPS_COORDS_STORAGE_KEY)
  if (savedGpsRaw) {
    try {
      const parsed = JSON.parse(savedGpsRaw) as { lat?: number; lon?: number }
      if (typeof parsed.lat === 'number' && typeof parsed.lon === 'number') {
        gpsCoords.value = { lat: parsed.lat, lon: parsed.lon }
      }
    } catch {
      // ignore invalid saved gps
    }
  }

  if (savedLoc === 'gps' && gpsCoords.value) {
    selectedLocationId.value = 'gps'
  } else if (savedLoc && CAMBODIA_LOCATIONS.some((l) => l.id === savedLoc)) {
    selectedLocationId.value = savedLoc
  }

  window.addEventListener('resize', handleResize, { passive: true })
  if (isDesktop.value) {
    void loadWeather(false)
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <section
    v-if="isDesktop"
    aria-label="ការព្យាករណ៍អាកាសធាតុកម្ពុជា (Cambodia Weather Forecast)"
    class="hidden lg:block relative overflow-hidden rounded-3xl border border-slate-200/95 bg-white p-4 sm:p-5 shadow-lg shadow-slate-900/5 dark:border-slate-700/90 dark:bg-slate-900 dark:shadow-[0_14px_34px_-10px_rgba(0,0,0,0.7)]"
  >
    <!-- Header Row: Location Picker + GPS + Refresh -->
    <div class="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
      <div class="flex items-center gap-2 min-w-0 flex-1">
        <div
          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
        >
          <MapPin class="h-4 w-4" />
        </div>

        <div class="min-w-0 flex-1">
          <p class="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            អាកាសធាតុ • Weather
          </p>
          <select
            v-model="selectedLocationId"
            @change="handleLocationSelectChange"
            aria-label="ជ្រើសរើសរាជធានី-ខេត្តសម្រាប់មើលអាកាសធាតុ"
            class="mt-0.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-extrabold text-slate-900 transition-colors hover:border-amber-500 focus:border-amber-500 focus-visible:outline-2 focus-visible:outline-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:border-amber-400"
          >
            <option v-if="gpsCoords" value="gps">
              ទីតាំងបច្ចុប្បន្ន (Current GPS)
            </option>
            <option v-for="loc in CAMBODIA_LOCATIONS" :key="loc.id" :value="loc.id">
              {{ loc.nameKh }} ({{ loc.nameEn }})
            </option>
          </select>
        </div>
      </div>

      <div class="flex items-center gap-1 shrink-0">
        <!-- GPS Locate Button -->
        <button
          type="button"
          @click="handleUseMyLocation"
          :disabled="isLocatingGps"
          aria-label="ប្រើទីតាំងបច្ចុប្បន្ន (Use current GPS location)"
          title="ប្រើទីតាំងបច្ចុប្បន្ន (GPS)"
          class="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:border-amber-500 hover:bg-amber-500 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:bg-amber-400 dark:hover:text-slate-950"
        >
          <LocateFixed class="h-3.5 w-3.5" />
        </button>

        <!-- Refresh Button -->
        <button
          type="button"
          @click="loadWeather(true)"
          :disabled="isLoading"
          aria-label="ធ្វើបច្ចុប្បន្នភាពអាកាសធាតុ (Refresh weather)"
          title="ធ្វើបច្ចុប្បន្នភាព (Refresh)"
          class="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:border-amber-500 hover:bg-amber-500 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:bg-amber-400 dark:hover:text-slate-950"
        >
          <RefreshCw class="h-3.5 w-3.5" :class="isLoading ? 'animate-spin' : ''" />
        </button>
      </div>
    </div>

    <!-- State 1: Loading (when no cached forecast yet) -->
    <div
      v-if="isLoading && !forecast"
      role="status"
      class="py-7 text-center space-y-2"
    >
      <RefreshCw class="mx-auto h-5 w-5 animate-spin text-amber-500" />
      <p class="text-xs font-semibold text-slate-600 dark:text-slate-300">
        កំពុងទាញយកទិន្នន័យអាកាសធាតុសម្រាប់ {{ activeLocation.nameKh }}...
      </p>
    </div>

    <!-- State 2: Error State with Actionable Retry -->
    <div
      v-else-if="errorMessage && !forecast"
      role="alert"
      class="mt-3 rounded-2xl border border-red-300 bg-red-50 p-3.5 text-center space-y-2 dark:border-red-500/50 dark:bg-red-950/50"
    >
      <p class="text-xs font-semibold text-red-800 dark:text-red-200 leading-relaxed">
        {{ errorMessage }}
      </p>
      <button
        type="button"
        @click="loadWeather(true)"
        class="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
      >
        <RefreshCw class="h-3.5 w-3.5" />
        <span>ព្យាយាមម្តងទៀត</span>
      </button>
    </div>

    <!-- State 3: Live Forecast Data -->
    <div v-else-if="forecast" class="mt-3.5 space-y-3">
      <!-- Non-blocking inline alert if a refresh/GPS attempt failed while showing cached forecast -->
      <p
        v-if="errorMessage"
        role="alert"
        class="rounded-xl border border-amber-400/50 bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-900 dark:border-amber-400/40 dark:bg-amber-500/15 dark:text-amber-200"
      >
        {{ errorMessage }}
      </p>

      <!-- Current Temperature & Condition Hero -->
      <div
        class="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-slate-50/85 p-3 dark:border-slate-700/90 dark:bg-slate-800/85"
      >
        <div class="flex items-center gap-3">
          <div
            class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-slate-200/80 bg-white dark:border-slate-700 dark:bg-slate-900"
          >
            <component
              :is="resolveWeatherIcon(forecast.currentMeta.kind, forecast.isDay)"
              class="h-6 w-6"
              :class="resolveIconColorClass(forecast.currentMeta.kind, forecast.isDay)"
            />
          </div>
          <div>
            <div class="flex items-baseline gap-1.5">
              <span class="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                {{ forecast.currentTempC }}°C
              </span>
            </div>
            <p class="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              កម្តៅជាក់ស្តែង {{ forecast.feelsLikeC }}°C
            </p>
          </div>
        </div>

        <div class="text-right min-w-0">
          <p class="text-xs font-extrabold text-slate-900 dark:text-white truncate">
            {{ forecast.currentMeta.labelKh }}
          </p>
          <p class="text-[11px] font-medium text-slate-600 dark:text-slate-300 truncate">
            {{ forecast.currentMeta.labelEn }}
          </p>
          <p class="mt-0.5 text-[11px] font-bold text-amber-800 dark:text-amber-300">
            ខ្ពស់ {{ forecast.todayMaxC }}° • ទាប {{ forecast.todayMinC }}°
          </p>
        </div>
      </div>

      <!-- 3-Metric Strip: Humidity, Wind, Rain Probability -->
      <div class="grid grid-cols-3 gap-1.5 text-center">
        <div
          class="rounded-xl border border-slate-200/90 bg-slate-50/70 px-2 py-2 dark:border-slate-700/80 dark:bg-slate-800/70"
        >
          <div class="flex items-center justify-center gap-1 text-sky-600 dark:text-sky-400">
            <Droplets class="h-3.5 w-3.5" />
            <span class="text-xs font-extrabold text-slate-900 dark:text-white"
              >{{ forecast.humidityPct }}%</span
            >
          </div>
          <p class="text-[10px] font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
            សំណើម
          </p>
        </div>

        <div
          class="rounded-xl border border-slate-200/90 bg-slate-50/70 px-2 py-2 dark:border-slate-700/80 dark:bg-slate-800/70"
        >
          <div class="flex items-center justify-center gap-1 text-slate-600 dark:text-slate-300">
            <Wind class="h-3.5 w-3.5" />
            <span class="text-xs font-extrabold text-slate-900 dark:text-white"
              >{{ forecast.windKmh }} <span class="text-[10px] font-semibold">km/h</span></span
            >
          </div>
          <p class="text-[10px] font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
            ល្បឿនខ្យល់
          </p>
        </div>

        <div
          class="rounded-xl border border-slate-200/90 bg-slate-50/70 px-2 py-2 dark:border-slate-700/80 dark:bg-slate-800/70"
        >
          <div class="flex items-center justify-center gap-1 text-sky-600 dark:text-sky-400">
            <Umbrella class="h-3.5 w-3.5" />
            <span class="text-xs font-extrabold text-slate-900 dark:text-white"
              >{{ forecast.todayRainProbPct }}%</span
            >
          </div>
          <p class="text-[10px] font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
            ឱកាសភ្លៀង
          </p>
        </div>
      </div>

      <!-- 5-Day Forecast Strip -->
      <div>
        <div class="flex items-center justify-between mb-1.5">
          <span class="text-[11px] font-bold text-slate-700 dark:text-slate-200">
            ការព្យាករណ៍ {{ toKhmerNumber(forecast.daily.length) }} ថ្ងៃ
          </span>
          <span class="text-[10px] font-medium text-slate-500 dark:text-slate-400">
            Open-Meteo • {{ forecast.fetchedAtLabel }}
          </span>
        </div>

        <div class="grid grid-cols-5 gap-1.5">
          <div
            v-for="day in forecast.daily"
            :key="day.dateIso"
            :title="`${day.dateIso}: ${day.meta.labelKh} (${day.tempMaxC}° / ${day.tempMinC}°)`"
            class="flex flex-col items-center rounded-xl border px-1 py-2 text-center"
            :class="
              day.isToday
                ? 'border-amber-500/50 bg-amber-50/80 dark:border-amber-400/45 dark:bg-amber-500/15'
                : 'border-slate-200/90 bg-slate-50/60 dark:border-slate-700/80 dark:bg-slate-800/60'
            "
          >
            <span
              class="text-[10px] font-extrabold leading-tight"
              :class="
                day.isToday
                  ? 'text-amber-900 dark:text-amber-200'
                  : 'text-slate-700 dark:text-slate-200'
              "
            >
              {{ day.dayShortKh }}
            </span>

            <component
              :is="resolveWeatherIcon(day.meta.kind, true)"
              class="my-1.5 h-4 w-4"
              :class="resolveIconColorClass(day.meta.kind, true)"
            />

            <span class="text-[11px] font-extrabold text-slate-900 dark:text-white leading-none">
              {{ day.tempMaxC }}°
            </span>
            <span class="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5 leading-none">
              {{ day.tempMinC }}°
            </span>

            <span
              class="mt-1 text-[9px] font-bold leading-none"
              :class="
                day.rainProbPct >= 25
                  ? 'text-sky-700 dark:text-sky-300'
                  : 'text-slate-400 dark:text-slate-500'
              "
            >
              {{ day.rainProbPct }}%
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
