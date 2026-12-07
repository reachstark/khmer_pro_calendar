<script setup lang="ts">
import type { Component } from 'vue'
import {
  X,
  Settings,
  Sun,
  Moon,
  Monitor,
  Type,
  Calendar,
  Layers,
  Eye,
  CloudRain,
  Wrench,
} from 'lucide-vue-next'
import { useCalendarState } from '@/composables/useCalendarState'
import {
  useCalendarSettings,
  type AppTheme,
  type FontSizeScale,
  type FontFamilyOption,
  type MiniToolsPosition,
} from '@/composables/useCalendarSettings'
import { useVisitorCount } from '@/composables/useVisitorCount'

const { isSettingsOpen } = useCalendarState()
const { visitorCount } = useVisitorCount()
const {
  theme,
  setTheme,
  startOfWeek,
  setStartOfWeek,
  showWeekNumbers,
  toggleWeekNumbers,
  fontSize,
  setFontSize,
  fontFamily,
  setFontFamily,
  enableSeasonsAnim,
  toggleSeasonsAnim,
  enableMiniTools,
  toggleMiniTools,
  miniToolsPosition,
  setMiniToolsPosition,
} = useCalendarSettings()

const miniToolsCornerOptions: {
  id: Exclude<MiniToolsPosition, 'custom'>
  labelKh: string
  labelEn: string
}[] = [
  { id: 'top-left', labelKh: 'លើឆ្វេង', labelEn: 'Top Left' },
  { id: 'top-right', labelKh: 'លើស្តាំ', labelEn: 'Top Right' },
  { id: 'bottom-left', labelKh: 'ក្រោមឆ្វេង', labelEn: 'Bottom Left' },
  { id: 'bottom-right', labelKh: 'ក្រោមស្តាំ', labelEn: 'Bottom Right' },
]

const themeOptions: { id: AppTheme; labelKh: string; labelEn: string; icon: Component }[] = [
  { id: 'light', labelKh: 'ពន្លឺ', labelEn: 'Light', icon: Sun },
  { id: 'dark', labelKh: 'ងងឹត', labelEn: 'Dark', icon: Moon },
  { id: 'system', labelKh: 'តាមប្រព័ន្ធ', labelEn: 'System', icon: Monitor },
]

const startDayOptions = [
  { id: 0, labelKh: 'ថ្ងៃអាទិត្យ', labelEn: 'Sunday' },
  { id: 1, labelKh: 'ថ្ងៃចន្ទ', labelEn: 'Monday' },
  { id: 6, labelKh: 'ថ្ងៃសៅរ៍', labelEn: 'Saturday' },
]

const fontSizeOptions: { id: FontSizeScale; labelKh: string; scale: string }[] = [
  { id: 'sm', labelKh: 'តូច (Small)', scale: '14px' },
  { id: 'md', labelKh: 'មធ្យម (Normal)', scale: '16px' },
  { id: 'lg', labelKh: 'ធំ (Large)', scale: '18px' },
  { id: 'xl', labelKh: 'ធំខ្លាំង (Extra Large)', scale: '20px' },
]

const fontFamilyOptions: {
  id: FontFamilyOption
  nameKh: string
  nameEn: string
  fontClass: string
}[] = [
  {
    id: 'google-sans',
    nameKh: 'Google Sans & Kantumruy Pro',
    nameEn: 'Default (លំនាំដើម)',
    fontClass: 'font-preview-google-sans',
  },
  {
    id: 'kantumruy',
    nameKh: 'Kantumruy Pro',
    nameEn: 'កន្ត្រុំរុយ ប្រូ',
    fontClass: 'font-preview-kantumruy',
  },
  {
    id: 'siemreap',
    nameKh: 'Khmer OS Siemreap',
    nameEn: 'សៀមរាប',
    fontClass: 'font-preview-siemreap',
  },
  { id: 'moul', nameKh: 'Moul Light', nameEn: 'មូល ឡាយថ៍', fontClass: 'font-preview-moul' },
]
</script>

<template>
  <div
    v-if="isSettingsOpen"
    class="fixed inset-0 z-50 flex items-center justify-center pt-[max(0.75rem,env(safe-area-inset-top,0px))] pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pl-[max(0.75rem,env(safe-area-inset-left,0px))] pr-[max(0.75rem,env(safe-area-inset-right,0px))] sm:p-4"
  >
    <!-- Backdrop overlay -->
    <div
      class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
      @click="isSettingsOpen = false"
    ></div>

    <!-- Settings Dialog -->
    <div
      class="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 animate-in fade-in zoom-in-95 duration-200"
    >
      <!-- Header -->
      <div
        class="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800"
      >
        <div class="flex items-center gap-2">
          <div
            class="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400"
          >
            <Settings class="h-4 w-4" />
          </div>
          <div>
            <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              ការកំណត់ប្រតិទិន
            </h3>
            <p class="text-[11px] text-slate-500 dark:text-slate-400">
              Customize theme, start day, fonts & week numbers
            </p>
          </div>
        </div>

        <button
          type="button"
          @click="isSettingsOpen = false"
          class="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 transition-colors"
        >
          <X class="h-4 w-4" />
        </button>
      </div>

      <div class="mt-4 space-y-5">
        <!-- 1. Theme Option (Light / Dark / Follow System) -->
        <div>
          <label
            class="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 mb-2"
          >
            <Sun class="h-4 w-4 text-amber-500" />
            <span>ស្បែកពណ៌ (Theme)</span>
          </label>
          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="opt in themeOptions"
              :key="opt.id"
              type="button"
              @click="setTheme(opt.id)"
              class="flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-2.5 sm:p-3 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
              :class="
                theme === opt.id
                  ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
              "
            >
              <component :is="opt.icon" class="h-5 w-5" />
              <div>
                <p class="text-xs font-bold leading-tight">{{ opt.labelKh }}</p>
                <p class="text-[10px] opacity-75 font-normal">{{ opt.labelEn }}</p>
              </div>
            </button>
          </div>
        </div>

        <!-- 2. Start of the week day customization -->
        <div>
          <label
            class="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 mb-2"
          >
            <Calendar class="h-4 w-4 text-blue-500" />
            <span>ថ្ងៃចាប់ផ្តើមសប្តាហ៍ (Start of the week)</span>
          </label>
          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="opt in startDayOptions"
              :key="opt.id"
              type="button"
              @click="setStartOfWeek(opt.id)"
              class="rounded-2xl border p-2.5 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
              :class="
                startOfWeek === opt.id
                  ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
              "
            >
              <p class="text-xs font-bold leading-tight">{{ opt.labelKh }}</p>
              <p class="text-[10px] opacity-75 font-normal">{{ opt.labelEn }}</p>
            </button>
          </div>
        </div>

        <!-- 3. Show / Hide Week Number -->
        <div
          class="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
        >
          <div class="flex items-center gap-2.5">
            <div
              class="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400"
            >
              <Layers class="h-4 w-4" />
            </div>
            <div>
              <p class="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                បង្ហាញលេខសប្តាហ៍ (Show Week Numbers)
              </p>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">
                បង្ហាញលេខរៀងសប្តាហ៍ (W1 - W52) លើប្រតិទិន
              </p>
            </div>
          </div>

          <!-- Switch Toggle -->
          <button
            type="button"
            role="switch"
            :aria-checked="showWeekNumbers"
            @click="toggleWeekNumbers"
            class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
            :class="showWeekNumbers ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'"
          >
            <span
              class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
              :class="showWeekNumbers ? 'translate-x-5' : 'translate-x-0'"
            ></span>
          </button>
        </div>

        <!-- 4. Font Family Selector -->
        <div>
          <label
            class="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 mb-2"
          >
            <Type class="h-4 w-4 text-purple-500" />
            <span>ពុម្ពអក្សរ (Font Family)</span>
          </label>
          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="opt in fontFamilyOptions"
              :key="opt.id"
              type="button"
              @click="setFontFamily(opt.id)"
              class="flex flex-col items-start justify-center rounded-2xl border p-2.5 sm:p-3 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
              :class="[
                fontFamily === opt.id
                  ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800',
                opt.fontClass,
              ]"
            >
              <span class="text-xs sm:text-sm font-bold leading-tight">{{ opt.nameKh }}</span>
              <span class="text-[10px] opacity-75 font-normal mt-0.5">{{ opt.nameEn }}</span>
            </button>
          </div>
        </div>

        <!-- 5. Font Size Customizations -->
        <div>
          <label
            class="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 mb-2"
          >
            <Type class="h-4 w-4 text-emerald-500" />
            <span>ទំហំអក្សរទូទៅ (Font Size)</span>
          </label>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              v-for="opt in fontSizeOptions"
              :key="opt.id"
              type="button"
              @click="setFontSize(opt.id)"
              class="rounded-2xl border p-2.5 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
              :class="
                fontSize === opt.id
                  ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
              "
            >
              <p class="text-xs font-bold leading-tight">{{ opt.labelKh }}</p>
              <p class="text-[10px] opacity-75 font-normal">{{ opt.scale }}</p>
            </button>
          </div>

          <!-- Live Font Preview -->
          <div
            class="mt-2.5 rounded-xl border border-slate-200/70 bg-slate-50/70 p-3 text-center dark:border-slate-800 dark:bg-slate-800/30"
          >
            <p class="text-slate-700 dark:text-slate-200 font-bold">គំរូអក្សរដែលបានជ្រើសរើស</p>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              ថ្ងៃពុធ ៩កើត ខែកត្តិក ឆ្នាំមមី អដ្ឋស័ក ពុទ្ធសករាជ ២៥៧០
            </p>
          </div>
        </div>

        <!-- 6. Cambodia Seasons Animation Toggle (Rainy & Dry) -->
        <div
          class="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
        >
          <div class="flex items-center gap-2.5">
            <div
              class="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400"
            >
              <CloudRain class="h-4 w-4" />
            </div>
            <div>
              <p class="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                ចលនារដូវកាលកម្ពុជា (Cambodia Seasons Animation)
              </p>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">
                បង្ហាញចលនាភ្លៀងធ្លាក់ក្នុងរដូវវស្សា (ឧសភា-តុលា) និងពន្លឺថ្ងៃរំហើយក្នុងរដូវប្រាំង
                (វិច្ឆិកា-មេសា)
              </p>
            </div>
          </div>

          <!-- Switch Toggle -->
          <button
            type="button"
            role="switch"
            :aria-checked="enableSeasonsAnim"
            @click="toggleSeasonsAnim"
            class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
            :class="enableSeasonsAnim ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'"
          >
            <span
              class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
              :class="enableSeasonsAnim ? 'translate-x-5' : 'translate-x-0'"
            ></span>
          </button>
        </div>

        <!-- 7. Desktop Mini Tools Toggle & Position (Desktop Exclusive, Enabled by Default) -->
        <div
          class="hidden lg:block rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50 space-y-3"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2.5 pr-3">
              <div
                class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300"
              >
                <Wrench class="h-4 w-4" />
              </div>
              <div>
                <p class="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                  ឧបករណ៍ជំនួយ (Desktop Mini Tools)
                </p>
                <p class="text-[11px] text-slate-600 dark:text-slate-400">
                  បង្ហាញផ្ទាំងឧបករណ៍ជំនួយ សម្រាប់បំប្លែងលេខជាអក្សរ គណនាថ្ងៃ អាយុ និងសករាជ
                </p>
              </div>
            </div>

            <!-- Switch Toggle -->
            <button
              type="button"
              role="switch"
              aria-label="ឧបករណ៍ជំនួយ (Desktop Mini Tools)"
              :aria-checked="enableMiniTools"
              @click="toggleMiniTools"
              class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
              :class="enableMiniTools ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'"
            >
              <span
                class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
                :class="enableMiniTools ? 'translate-x-5' : 'translate-x-0'"
              ></span>
            </button>
          </div>

          <!-- Corner Position Selector -->
          <div
            v-if="enableMiniTools"
            class="border-t border-slate-200/80 pt-3 dark:border-slate-700/80 space-y-2"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-slate-700 dark:text-slate-200">
                ទីតាំងផ្ទាំងឧបករណ៍ (Position)
              </span>
              <span
                v-if="miniToolsPosition === 'custom'"
                class="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300"
              >
                ទីតាំងអូសដោយផ្ទាល់ (Custom)
              </span>
            </div>

            <div class="grid grid-cols-2 gap-1.5">
              <button
                v-for="corner in miniToolsCornerOptions"
                :key="corner.id"
                type="button"
                @click="setMiniToolsPosition(corner.id)"
                class="rounded-xl border px-2.5 py-2 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500"
                :class="
                  miniToolsPosition === corner.id
                    ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-amber-500/60 hover:bg-amber-50/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-amber-400/60'
                "
              >
                <p class="text-xs font-bold leading-tight">{{ corner.labelKh }}</p>
                <p class="text-[10px] opacity-75 font-normal">{{ corner.labelEn }}</p>
              </button>
            </div>

            <p class="text-[10px] text-slate-500 dark:text-slate-400">
              អ្នកក៏អាចចាប់អូសប៊ូតុងចំណុច (Grip) នៅលើផ្ទាំងឧបករណ៍ ដើម្បីផ្លាស់ទីទៅគ្រប់ទីតាំងលើអេក្រង់។
            </p>
          </div>
        </div>
      </div>

      <!-- Footer Button -->
      <button
        type="button"
        @click="isSettingsOpen = false"
        class="mt-6 w-full rounded-2xl bg-amber-500 py-2.5 text-xs sm:text-sm font-bold text-slate-950 hover:bg-amber-400 shadow-md shadow-amber-500/20 active:scale-98 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
      >
        រក្សាទុក
      </button>

      <!-- Attribution & Visitor Counter -->
      <div
        class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center gap-2 text-xs text-slate-400 dark:text-slate-500"
      >
        <div
          v-if="visitorCount !== null"
          class="flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 font-medium text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/60 shadow-2xs"
        >
          <Eye class="h-3.5 w-3.5 text-amber-500" />
          <span>អ្នកប្រើប្រាស់:</span>
          <span class="font-bold text-slate-800 dark:text-slate-100 font-mono">{{
            visitorCount.toLocaleString()
          }}</span>
        </div>
        <p>
          Made by <span class="font-bold text-slate-700 dark:text-slate-300">Le Boritheareach</span>
        </p>
      </div>
    </div>
  </div>
</template>
