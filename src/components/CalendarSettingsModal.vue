<script setup lang="ts">
import { ref, watch, nextTick, type Component } from 'vue'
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
  DatabaseBackup,
  Download,
  Upload,
  Trash2,
  CheckCircle2,
  AlertCircle,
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
import { useUserEvents } from '@/composables/useUserEvents'

const { isSettingsOpen } = useCalendarState()
const { visitorCount } = useVisitorCount()
const {
  totalEventsCount,
  shouldFocusBackupInSettings,
  downloadEventsBackup,
  importEventsBackupJson,
  clearAllEvents,
} = useUserEvents()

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

const backupSectionEl = ref<HTMLElement | null>(null)
const backupFileInput = ref<HTMLInputElement | null>(null)
const restoreMode = ref<'merge' | 'replace'>('merge')
const backupStatus = ref<{ type: 'success' | 'error'; message: string } | null>(null)
const confirmClearAll = ref(false)
const isBackupHighlighted = ref(false)

watch(isSettingsOpen, async (open) => {
  backupStatus.value = null
  confirmClearAll.value = false

  if (open && shouldFocusBackupInSettings.value) {
    shouldFocusBackupInSettings.value = false
    await nextTick()
    backupSectionEl.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    isBackupHighlighted.value = true
    setTimeout(() => {
      isBackupHighlighted.value = false
    }, 1800)
  }
})

function handleExportBackup() {
  confirmClearAll.value = false
  if (totalEventsCount.value === 0) {
    backupStatus.value = {
      type: 'error',
      message: 'មិនទាន់មានព្រឹត្តិការណ៍សម្រាប់បម្រុងទុកទេ។ សូមបង្កើតព្រឹត្តិការណ៍យ៉ាងហោចណាស់ ១ ជាមុនសិន។',
    }
    return
  }

  const res = downloadEventsBackup()
  if (res.ok) {
    backupStatus.value = {
      type: 'success',
      message: `បានទាញយកឯកសារបម្រុងទុក (${res.count} ព្រឹត្តិការណ៍)៖ ${res.filename}`,
    }
  } else {
    backupStatus.value = {
      type: 'error',
      message: 'មិនអាចទាញយកឯកសារបម្រុងទុកបានទេ សូមព្យាយាមម្តងទៀត។',
    }
  }
}

function triggerRestoreFilePicker() {
  confirmClearAll.value = false
  backupStatus.value = null
  backupFileInput.value?.click()
}

async function handleRestoreFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  try {
    const rawText = await file.text()
    const result = importEventsBackupJson(rawText, restoreMode.value)
    backupStatus.value = {
      type: result.ok ? 'success' : 'error',
      message: result.messageKh,
    }
  } catch {
    backupStatus.value = {
      type: 'error',
      message: 'មិនអាចអានឯកសារដែលបានជ្រើសរើសទេ។ សូមជ្រើសរើសឯកសារ .json ត្រឹមត្រូវ។',
    }
  } finally {
    input.value = ''
  }
}

function handleClearAllEvents() {
  if (!confirmClearAll.value) {
    confirmClearAll.value = true
    return
  }
  const removedCount = totalEventsCount.value
  clearAllEvents()
  confirmClearAll.value = false
  backupStatus.value = {
    type: 'success',
    message: `បានលុបព្រឹត្តិការណ៍ផ្ទាល់ខ្លួនទាំងអស់ (${removedCount}) ចេញពីឧបករណ៍នេះ។`,
  }
}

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
  { id: 'xl', labelKh: 'ធំខ្លាំង (XL)', scale: '20px' },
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
    role="dialog"
    aria-modal="true"
    aria-labelledby="calendar-settings-heading"
  >
    <!-- Backdrop overlay -->
    <div
      class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
      @click="isSettingsOpen = false"
    ></div>

    <!-- Settings Dialog -->
    <div
      class="relative z-10 w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 animate-in fade-in zoom-in-95 duration-200"
    >
      <!-- Header -->
      <div
        class="flex items-center justify-between border-b border-slate-200/90 pb-3.5 dark:border-slate-700/90"
      >
        <div class="flex items-center gap-2.5">
          <div
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400"
          >
            <Settings class="h-4.5 w-4.5" />
          </div>
          <div>
            <h3
              id="calendar-settings-heading"
              class="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white"
            >
              ការកំណត់ប្រតិទិន
            </h3>
            <p class="text-[11px] text-slate-500 dark:text-slate-400">
              ស្បែកពណ៌ ពុម្ពអក្សរ ចលនារដូវកាល និងបម្រុងទុកព្រឹត្តិការណ៍
            </p>
          </div>
        </div>

        <button
          type="button"
          @click="isSettingsOpen = false"
          aria-label="បិទផ្ទាំងការកំណត់"
          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors"
        >
          <X class="h-4 w-4" />
        </button>
      </div>

      <!-- Sections with explicit horizontal dividers between every section -->
      <div>
        <!-- 1. Theme Option (Light / Dark / Follow System) -->
        <section class="py-4 sm:py-5">
          <label
            class="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 mb-2.5"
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
              class="flex min-h-14 flex-col items-center justify-center gap-1.5 rounded-2xl border p-2.5 sm:p-3 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
              :class="
                theme === opt.id
                  ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold shadow-2xs'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
              "
            >
              <component :is="opt.icon" class="h-5 w-5" />
              <div>
                <p class="text-xs font-bold leading-tight">{{ opt.labelKh }}</p>
                <p class="text-[10px] opacity-80 font-normal">{{ opt.labelEn }}</p>
              </div>
            </button>
          </div>
        </section>

        <!-- 2. Start of the week day customization -->
        <section class="border-t border-slate-200 dark:border-slate-700/90 py-4 sm:py-5">
          <label
            class="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 mb-2.5"
          >
            <Calendar class="h-4 w-4 text-sky-500" />
            <span>ថ្ងៃចាប់ផ្តើមសប្តាហ៍ (Start of the week)</span>
          </label>
          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="opt in startDayOptions"
              :key="opt.id"
              type="button"
              @click="setStartOfWeek(opt.id)"
              class="min-h-12 rounded-2xl border p-2.5 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
              :class="
                startOfWeek === opt.id
                  ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold shadow-2xs'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
              "
            >
              <p class="text-xs font-bold leading-tight">{{ opt.labelKh }}</p>
              <p class="text-[10px] opacity-80 font-normal">{{ opt.labelEn }}</p>
            </button>
          </div>
        </section>

        <!-- 3. Show / Hide Week Number -->
        <section class="border-t border-slate-200 dark:border-slate-700/90 py-4 sm:py-5">
          <div
            class="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/90 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
          >
            <div class="flex items-center gap-2.5">
              <div
                class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400"
              >
                <Layers class="h-4 w-4" />
              </div>
              <div>
                <p class="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                  បង្ហាញលេខសប្តាហ៍ (Show Week Numbers)
                </p>
                <p class="text-[11px] text-slate-600 dark:text-slate-400">
                  បង្ហាញលេខរៀងសប្តាហ៍ (W1 - W52) លើប្រតិទិន
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-label="បង្ហាញលេខសប្តាហ៍"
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
        </section>

        <!-- 4. Font Family Selector -->
        <section class="border-t border-slate-200 dark:border-slate-700/90 py-4 sm:py-5">
          <label
            class="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 mb-2.5"
          >
            <Type class="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <span>ពុម្ពអក្សរ (Font Family)</span>
          </label>
          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="opt in fontFamilyOptions"
              :key="opt.id"
              type="button"
              @click="setFontFamily(opt.id)"
              class="flex min-h-14 flex-col items-start justify-center rounded-2xl border p-2.5 sm:p-3 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
              :class="[
                fontFamily === opt.id
                  ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold shadow-2xs'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800',
                opt.fontClass,
              ]"
            >
              <span class="text-xs sm:text-sm font-bold leading-tight">{{ opt.nameKh }}</span>
              <span class="text-[10px] opacity-80 font-normal mt-0.5">{{ opt.nameEn }}</span>
            </button>
          </div>
        </section>

        <!-- 5. Font Size Customizations -->
        <section class="border-t border-slate-200 dark:border-slate-700/90 py-4 sm:py-5">
          <label
            class="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 mb-2.5"
          >
            <Type class="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span>ទំហំអក្សរទូទៅ (Font Size)</span>
          </label>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              v-for="opt in fontSizeOptions"
              :key="opt.id"
              type="button"
              @click="setFontSize(opt.id)"
              class="min-h-12 rounded-2xl border p-2.5 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
              :class="
                fontSize === opt.id
                  ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold shadow-2xs'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
              "
            >
              <p class="text-xs font-bold leading-tight">{{ opt.labelKh }}</p>
              <p class="text-[10px] opacity-80 font-normal">{{ opt.scale }}</p>
            </button>
          </div>

          <!-- Live Font Preview -->
          <div
            class="mt-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 text-center dark:border-slate-800 dark:bg-slate-800/40"
          >
            <p class="text-slate-800 dark:text-slate-200 font-bold">គំរូអក្សរដែលបានជ្រើសរើស</p>
            <p class="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              ថ្ងៃពុធ ៩កើត ខែកត្តិក ឆ្នាំមមី អដ្ឋស័ក ពុទ្ធសករាជ ២៥៧០
            </p>
          </div>
        </section>

        <!-- 6. Cambodia Seasons Animation Toggle (Rainy & Dry) -->
        <section class="border-t border-slate-200 dark:border-slate-700/90 py-4 sm:py-5">
          <div
            class="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/90 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
          >
            <div class="flex items-center gap-2.5">
              <div
                class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400"
              >
                <CloudRain class="h-4 w-4" />
              </div>
              <div>
                <p class="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                  ចលនារដូវកាលកម្ពុជា (Cambodia Seasons Animation)
                </p>
                <p class="text-[11px] text-slate-600 dark:text-slate-400">
                  បង្ហាញចលនាភ្លៀងធ្លាក់ក្នុងរដូវវស្សា (ឧសភា-តុលា) និងពន្លឺថ្ងៃរំហើយក្នុងរដូវប្រាំង
                  (វិច្ឆិកា-មេសា)
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-label="ចលនារដូវកាលកម្ពុជា"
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
        </section>

        <!-- 7. Personal Events Backup & Restore (បម្រុងទុក & ស្តារព្រឹត្តិការណ៍ផ្ទាល់ខ្លួន) -->
        <section
          ref="backupSectionEl"
          id="settings-events-backup-section"
          class="border-t border-slate-200 dark:border-slate-700/90 py-4 sm:py-5"
        >
          <div
            class="rounded-2xl border p-3.5 sm:p-4 transition-colors space-y-3"
            :class="
              isBackupHighlighted
                ? 'border-emerald-500 bg-emerald-50/70 dark:border-emerald-400 dark:bg-emerald-950/35'
                : 'border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-slate-800/50'
            "
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <div
                  class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25"
                >
                  <DatabaseBackup class="h-4.5 w-4.5" />
                </div>
                <div>
                  <p class="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                    បម្រុងទុក និងស្តារព្រឹត្តិការណ៍ (Backup & Restore)
                  </p>
                  <p class="text-[11px] text-slate-600 dark:text-slate-400">
                    ព្រឹត្តិការណ៍រក្សាទុកក្នុងឧបករណ៍នេះ៖
                    <span class="font-extrabold text-emerald-800 dark:text-emerald-300">{{
                      totalEventsCount
                    }}</span>
                  </p>
                </div>
              </div>

              <button
                v-if="totalEventsCount > 0"
                type="button"
                @click="handleClearAllEvents"
                class="inline-flex min-h-11 items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-500"
                :class="
                  confirmClearAll
                    ? 'border-red-600 bg-red-600 text-white hover:bg-red-700'
                    : 'border-red-300 bg-white text-red-700 hover:bg-red-50 dark:border-red-500/40 dark:bg-slate-900 dark:text-red-300 dark:hover:bg-red-950/50'
                "
              >
                <Trash2 class="h-3.5 w-3.5 shrink-0" />
                <span>{{ confirmClearAll ? 'បញ្ជាក់លុបទាំងអស់?' : 'លុបទាំងអស់' }}</span>
              </button>
            </div>

            <!-- Restore Mode Selector -->
            <div class="space-y-1.5">
              <span class="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                របៀបស្តារទិន្នន័យពេលបញ្ចូលឯកសារ (Restore Mode)
              </span>
              <div class="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  @click="restoreMode = 'merge'"
                  class="min-h-11 rounded-xl border px-2.5 py-2 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500"
                  :class="
                    restoreMode === 'merge'
                      ? 'border-amber-500 bg-amber-500/15 text-amber-900 dark:text-amber-200 font-bold'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-amber-500/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  "
                >
                  <p class="text-xs font-bold leading-tight">បញ្ចូលបន្ថែម (Merge)</p>
                  <p class="text-[10px] opacity-80 font-normal">រក្សាទិន្នន័យចាស់ + បន្ថែមថ្មី</p>
                </button>

                <button
                  type="button"
                  @click="restoreMode = 'replace'"
                  class="min-h-11 rounded-xl border px-2.5 py-2 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500"
                  :class="
                    restoreMode === 'replace'
                      ? 'border-amber-500 bg-amber-500/15 text-amber-900 dark:text-amber-200 font-bold'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-amber-500/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  "
                >
                  <p class="text-xs font-bold leading-tight">ជំនួសទាំងអស់ (Replace)</p>
                  <p class="text-[10px] opacity-80 font-normal">ប្រើតែទិន្នន័យពីឯកសារ</p>
                </button>
              </div>
            </div>

            <!-- Export & Restore Action Buttons -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                @click="handleExportBackup"
                class="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 transition-colors"
              >
                <Download class="h-4 w-4 shrink-0" />
                <span>ទាញយកឯកសារបម្រុងទុក</span>
              </button>

              <button
                type="button"
                @click="triggerRestoreFilePicker"
                class="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-extrabold text-slate-800 hover:border-amber-500 hover:bg-amber-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-amber-400 dark:hover:bg-slate-800 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 transition-colors"
              >
                <Upload class="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>ស្តារពីឯកសារ (.json)</span>
              </button>

              <input
                ref="backupFileInput"
                type="file"
                accept=".json,application/json"
                class="sr-only"
                aria-label="ជ្រើសរើសឯកសារបម្រុងទុក JSON"
                @change="handleRestoreFileChange"
              />
            </div>

            <!-- Status / Error Feedback -->
            <div
              v-if="backupStatus"
              :role="backupStatus.type === 'error' ? 'alert' : 'status'"
              class="flex items-start gap-2 rounded-xl border px-3 py-2 text-xs font-semibold leading-relaxed"
              :class="
                backupStatus.type === 'success'
                  ? 'border-emerald-500/45 bg-emerald-50 text-emerald-900 dark:border-emerald-400/40 dark:bg-emerald-950/60 dark:text-emerald-200'
                  : 'border-red-400 bg-red-50 text-red-800 dark:border-red-500/60 dark:bg-red-950/60 dark:text-red-200'
              "
            >
              <component
                :is="backupStatus.type === 'success' ? CheckCircle2 : AlertCircle"
                class="h-4 w-4 shrink-0 mt-0.5"
              />
              <span>{{ backupStatus.message }}</span>
            </div>
          </div>
        </section>

        <!-- 8. Desktop Mini Tools Toggle & Position (Desktop Exclusive) -->
        <section class="hidden lg:block border-t border-slate-200 dark:border-slate-700/90 py-4 sm:py-5">
          <div
            class="rounded-2xl border border-slate-200 bg-slate-50/90 p-3.5 dark:border-slate-800 dark:bg-slate-800/50 space-y-3"
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2.5 pr-3">
                <div
                  class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300"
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
                  class="min-h-11 rounded-xl border px-2.5 py-2 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500"
                  :class="
                    miniToolsPosition === corner.id
                      ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-amber-500/60 hover:bg-amber-50/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-amber-400/60'
                  "
                >
                  <p class="text-xs font-bold leading-tight">{{ corner.labelKh }}</p>
                  <p class="text-[10px] opacity-80 font-normal">{{ corner.labelEn }}</p>
                </button>
              </div>

              <p class="text-[10px] text-slate-600 dark:text-slate-400">
                អ្នកក៏អាចចាប់អូសប៊ូតុងចំណុច (Grip) នៅលើផ្ទាំងឧបករណ៍ ដើម្បីផ្លាស់ទីទៅគ្រប់ទីតាំងលើអេក្រង់។
              </p>
            </div>
          </div>
        </section>
      </div>

      <!-- Footer Button -->
      <div class="border-t border-slate-200/90 pt-4 dark:border-slate-700/90">
        <button
          type="button"
          @click="isSettingsOpen = false"
          class="w-full min-h-11 rounded-2xl bg-amber-500 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-amber-400 shadow-md shadow-amber-500/20 active:scale-98 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
        >
          រួចរាល់
        </button>
      </div>

      <!-- Attribution & Visitor Counter -->
      <div
        class="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800 flex flex-col items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400"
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
