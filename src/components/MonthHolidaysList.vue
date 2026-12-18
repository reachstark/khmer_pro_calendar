<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  CalendarDays,
  ChevronRight,
  X,
  Plus,
  Clock,
  Repeat,
  DatabaseBackup,
  CalendarPlus,
} from 'lucide-vue-next'
import { useCalendarState } from '@/composables/useCalendarState'
import {
  useUserEvents,
  getCategoryMeta,
  type MonthUserEventItem,
} from '@/composables/useUserEvents'
import type { KhmerDayDetail } from '@/utils/khmerCalendar'

const {
  currentMonth,
  currentMonthTheme,
  currentYear,
  monthHolidays,
  selectDate,
  isHolidaysDrawerOpen,
  isSettingsOpen,
} = useCalendarState()

const {
  getEventsForMonth,
  openCreateEventModal,
  shouldFocusBackupInSettings,
} = useUserEvents()

type FilterType = 'all' | 'holidays' | 'holyDays' | 'userEvents'
const activeFilter = ref<FilterType>('all')

type MonthListEntry =
  | {
      kind: 'calendar'
      key: string
      day: number
      sortOrder: number
      dayDetail: KhmerDayDetail
    }
  | {
      kind: 'user'
      key: string
      day: number
      sortOrder: number
      item: MonthUserEventItem
    }

const monthUserEvents = computed(() =>
  getEventsForMonth(currentYear.value, currentMonth.value),
)

const calendarEntries = computed<MonthListEntry[]>(() => {
  const { holidays, holyDays } = monthHolidays.value
  const combined = [...holidays]
  for (const h of holyDays) {
    if (!combined.some((item) => item.gregorian.day === h.gregorian.day)) {
      combined.push(h)
    }
  }
  return combined
    .sort((a, b) => a.gregorian.day - b.gregorian.day)
    .map((dayDetail) => ({
      kind: 'calendar',
      key: `cal-${dayDetail.gregorian.isoDateString}`,
      day: dayDetail.gregorian.day,
      sortOrder: 0,
      dayDetail,
    }))
})

const userEntries = computed<MonthListEntry[]>(() =>
  monthUserEvents.value.map((item, idx) => ({
    kind: 'user',
    key: `usr-${item.event.id}-${item.effectiveIsoDate}`,
    day: item.effectiveDay,
    sortOrder: 1 + idx,
    item,
  })),
)

const allEntries = computed<MonthListEntry[]>(() =>
  [...calendarEntries.value, ...userEntries.value].sort((a, b) => {
    if (a.day !== b.day) return a.day - b.day
    return a.sortOrder - b.sortOrder
  }),
)

const filteredEntries = computed<MonthListEntry[]>(() => {
  if (activeFilter.value === 'holidays') {
    return monthHolidays.value.holidays.map((dayDetail) => ({
      kind: 'calendar',
      key: `hol-${dayDetail.gregorian.isoDateString}`,
      day: dayDetail.gregorian.day,
      sortOrder: 0,
      dayDetail,
    }))
  }
  if (activeFilter.value === 'holyDays') {
    return monthHolidays.value.holyDays.map((dayDetail) => ({
      kind: 'calendar',
      key: `holy-${dayDetail.gregorian.isoDateString}`,
      day: dayDetail.gregorian.day,
      sortOrder: 0,
      dayDetail,
    }))
  }
  if (activeFilter.value === 'userEvents') {
    return userEntries.value
  }
  return allEntries.value
})

const defaultCreateIsoForViewedMonth = computed(() => {
  const now = new Date()
  const day =
    now.getFullYear() === currentYear.value && now.getMonth() === currentMonth.value
      ? now.getDate()
      : 1
  return `${currentYear.value}-${String(currentMonth.value + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
})

function handleSelectDay(item: KhmerDayDetail) {
  selectDate(item)
  isHolidaysDrawerOpen.value = false
}

function handleCreateEventInMonth() {
  openCreateEventModal(defaultCreateIsoForViewedMonth.value)
}

function handleOpenBackupSettings() {
  shouldFocusBackupInSettings.value = true
  isHolidaysDrawerOpen.value = false
  isSettingsOpen.value = true
}
</script>

<template>
  <div
    class="flex flex-col flex-1 h-full min-h-0 rounded-3xl border border-slate-200/90 bg-white/95 p-4 shadow-xl shadow-slate-200/50 dark:border-slate-800/90 dark:bg-slate-900/95 dark:shadow-none transition-colors"
  >
    <!-- Header -->
    <div
      class="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-3 dark:border-slate-800"
    >
      <div class="flex items-center gap-2 min-w-0">
        <div
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400"
        >
          <CalendarDays class="h-4.5 w-4.5" />
        </div>
        <div class="min-w-0">
          <h3 class="text-sm font-extrabold text-slate-900 dark:text-white truncate">
            បុណ្យជាតិ ថ្ងៃសីល & ព្រឹត្តិការណ៍
          </h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400">
            ខែ{{ currentMonthTheme.khmerName }} {{ currentYear }}
          </p>
        </div>
      </div>

      <!-- Header Actions: Create Event + Backup/Restore + Mobile Close -->
      <div class="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          @click="handleOpenBackupSettings"
          title="បម្រុងទុក និងស្តារព្រឹត្តិការណ៍ (Backup & Restore)"
          aria-label="បម្រុងទុក និងស្តារព្រឹត្តិការណ៍"
          class="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-500 hover:bg-amber-50 hover:text-amber-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300 transition-colors"
        >
          <DatabaseBackup class="h-4 w-4" />
        </button>

        <button
          type="button"
          @click="handleCreateEventInMonth"
          class="inline-flex min-h-11 items-center justify-center gap-1 rounded-xl bg-amber-500 px-3 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-400 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500 transition-colors"
        >
          <Plus class="h-4 w-4 shrink-0" />
          <span>បង្កើត</span>
        </button>

        <button
          v-if="isHolidaysDrawerOpen"
          type="button"
          @click="isHolidaysDrawerOpen = false"
          aria-label="បិទបញ្ជីព្រឹត្តិការណ៍"
          class="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500 dark:bg-slate-800 dark:text-slate-300 lg:hidden"
        >
          <X class="h-4 w-4" />
        </button>
      </div>
    </div>

    <!-- Filter Tabs (2x2 accessible touch targets) -->
    <div
      class="grid grid-cols-2 gap-1.5 my-3 rounded-2xl bg-slate-100/90 p-1.5 dark:bg-slate-800/75 text-xs font-semibold"
    >
      <button
        type="button"
        @click="activeFilter = 'all'"
        class="min-h-11 rounded-xl px-2 py-1.5 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500"
        :class="
          activeFilter === 'all'
            ? 'bg-white shadow-xs text-slate-900 font-bold dark:bg-slate-700 dark:text-white'
            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
        "
      >
        ទាំងអស់ ({{ allEntries.length }})
      </button>

      <button
        type="button"
        @click="activeFilter = 'holidays'"
        class="min-h-11 rounded-xl px-2 py-1.5 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500"
        :class="
          activeFilter === 'holidays'
            ? 'bg-white shadow-xs text-red-700 font-bold dark:bg-slate-700 dark:text-red-300'
            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
        "
      >
        បុណ្យជាតិ ({{ monthHolidays.holidays.length }})
      </button>

      <button
        type="button"
        @click="activeFilter = 'holyDays'"
        class="min-h-11 rounded-xl px-2 py-1.5 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500"
        :class="
          activeFilter === 'holyDays'
            ? 'bg-white shadow-xs text-amber-800 font-bold dark:bg-slate-700 dark:text-amber-300'
            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
        "
      >
        ថ្ងៃសីល ({{ monthHolidays.holyDays.length }})
      </button>

      <button
        type="button"
        @click="activeFilter = 'userEvents'"
        class="min-h-11 rounded-xl px-2 py-1.5 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500"
        :class="
          activeFilter === 'userEvents'
            ? 'bg-white shadow-xs text-emerald-800 font-bold dark:bg-slate-700 dark:text-emerald-300'
            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
        "
      >
        ផ្ទាល់ខ្លួន ({{ monthUserEvents.length }})
      </button>
    </div>

    <!-- Events List Container -->
    <div
      class="flex-1 overflow-y-auto space-y-2 px-0.5 py-1 pr-1 pb-3 min-h-0 max-h-[440px] lg:max-h-none"
    >
      <!-- Empty State -->
      <div
        v-if="filteredEntries.length === 0"
        class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/90 bg-slate-50/70 px-4 py-8 text-center dark:border-slate-700 dark:bg-slate-800/40"
      >
        <CalendarPlus class="h-8 w-8 text-emerald-600/80 dark:text-emerald-400/80 mb-2" />
        <p class="text-xs font-bold text-slate-800 dark:text-slate-200">
          {{
            activeFilter === 'userEvents'
              ? 'មិនទាន់មានព្រឹត្តិការណ៍ផ្ទាល់ខ្លួនក្នុងខែនេះទេ'
              : 'មិនមានព្រឹត្តិការណ៍ក្នុងតម្រងនេះសម្រាប់ខែនេះទេ'
          }}
        </p>
        <p class="mt-1 text-[11px] text-slate-600 dark:text-slate-400 max-w-xs leading-relaxed">
          អ្នកអាចកត់ត្រាថ្ងៃខួបកំណើត ពិធីបុណ្យ ឬការណាត់ជួប ឬស្តារទិន្នន័យពីឯកសារបម្រុងទុក។
        </p>
        <div class="mt-3 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            @click="handleCreateEventInMonth"
            class="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500 transition-colors"
          >
            <Plus class="h-4 w-4" />
            <span>បង្កើតព្រឹត្តិការណ៍</span>
          </button>

          <button
            type="button"
            @click="handleOpenBackupSettings"
            class="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500 transition-colors"
          >
            <DatabaseBackup class="h-4 w-4" />
            <span>បម្រុងទុក / ស្តារ</span>
          </button>
        </div>
      </div>

      <template v-for="entry in filteredEntries" :key="entry.key">
        <!-- 1. Official Holiday / Holy Day Entry -->
        <button
          v-if="entry.kind === 'calendar'"
          type="button"
          @click="handleSelectDay(entry.dayDetail)"
          class="group flex w-full items-center justify-between rounded-2xl border p-2.5 sm:px-3 text-left transition-all duration-150 hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500"
          :class="[
            entry.dayDetail.holiday && entry.dayDetail.holiday.isOffDay
              ? 'border-red-100/90 bg-[#fef7f7] hover:bg-red-50 hover:border-red-200 dark:border-slate-800 dark:bg-[#121826] dark:hover:bg-[#182032] dark:hover:border-slate-700'
              : entry.dayDetail.holiday
                ? 'border-blue-100/90 bg-[#f6f9fe] hover:bg-blue-50 hover:border-blue-200 dark:border-slate-800 dark:bg-[#121826] dark:hover:bg-[#182032] dark:hover:border-slate-700'
                : 'border-amber-100/80 bg-[#fffdf7] hover:bg-amber-50/70 hover:border-amber-200 dark:border-slate-800 dark:bg-[#121826] dark:hover:bg-[#182032] dark:hover:border-slate-700',
          ]"
        >
          <div class="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1 mr-2">
            <div
              class="flex flex-col items-center justify-center rounded-xl sm:rounded-2xl w-11 h-11 shrink-0 text-center shadow-xs transition-transform group-hover:scale-105"
              :class="
                entry.dayDetail.holiday && entry.dayDetail.holiday.isOffDay
                  ? 'bg-red-600 text-white'
                  : entry.dayDetail.isHolyDay
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-blue-600 text-white'
              "
            >
              <span class="text-sm sm:text-base font-extrabold leading-none font-sans tracking-tight">
                {{ entry.dayDetail.gregorian.day }}
              </span>
              <span class="text-[9px] sm:text-[10px] font-bold leading-none mt-0.5 opacity-95">
                {{ entry.dayDetail.khmer.dayOfWeekName }}
              </span>
            </div>

            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <h4 class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                  {{
                    entry.dayDetail.holiday
                      ? entry.dayDetail.holiday.titleKh
                      : entry.dayDetail.holyDayLabel
                  }}
                </h4>

                <span
                  v-if="entry.dayDetail.holiday && entry.dayDetail.holiday.isOffDay"
                  class="rounded-md bg-red-100 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold text-red-700 dark:bg-red-950/70 dark:text-red-300"
                >
                  ឈប់សម្រាក
                </span>

                <span
                  v-if="entry.dayDetail.holiday && entry.dayDetail.isHolyDay"
                  class="rounded-md bg-amber-100 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300"
                >
                  {{ entry.dayDetail.holyDayLabel }}
                </span>
              </div>

              <p class="text-[10px] sm:text-[11px] text-slate-600 dark:text-slate-400 font-normal mt-0.5">
                {{ entry.dayDetail.formattedShortKhmer }} • {{ entry.dayDetail.khmer.animalYearName }}
              </p>
            </div>
          </div>

          <ChevronRight
            class="h-4 w-4 sm:h-4.5 sm:w-4.5 text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-200 group-hover:translate-x-0.5 transition-all shrink-0"
          />
        </button>

        <!-- 2. User Personal Event Entry -->
        <button
          v-else
          type="button"
          @click="handleSelectDay(entry.item.dayDetail)"
          class="group flex w-full items-center justify-between rounded-2xl border border-emerald-200/95 bg-emerald-50/55 hover:bg-emerald-50 hover:border-emerald-400/80 p-2.5 sm:px-3 text-left transition-all duration-150 hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500 dark:border-emerald-500/35 dark:bg-emerald-950/25 dark:hover:bg-emerald-950/40 dark:hover:border-emerald-400/60"
        >
          <div class="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1 mr-2">
            <!-- Emerald Date Squircle -->
            <div
              class="flex flex-col items-center justify-center rounded-xl sm:rounded-2xl w-11 h-11 shrink-0 text-center bg-emerald-600 text-white shadow-xs transition-transform group-hover:scale-105 dark:bg-emerald-500 dark:text-slate-950"
            >
              <span class="text-sm sm:text-base font-extrabold leading-none font-sans tracking-tight">
                {{ entry.item.effectiveDay }}
              </span>
              <span class="text-[9px] sm:text-[10px] font-bold leading-none mt-0.5 opacity-95">
                {{ entry.item.dayDetail.khmer.dayOfWeekName }}
              </span>
            </div>

            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5 flex-wrap">
                <h4 class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                  {{ entry.item.event.title }}
                </h4>

                <span
                  class="rounded-md border px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold"
                  :class="getCategoryMeta(entry.item.event.category).badgeClass"
                >
                  {{ getCategoryMeta(entry.item.event.category).labelKh }}
                </span>

                <span
                  v-if="entry.item.event.time"
                  class="inline-flex items-center gap-0.5 rounded-md bg-white/90 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold text-slate-700 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"
                >
                  <Clock class="h-2.5 w-2.5 text-amber-600 dark:text-amber-400" />
                  <span>{{ entry.item.event.time }}</span>
                </span>

                <Repeat
                  v-if="entry.item.event.repeatYearly"
                  class="h-3 w-3 text-emerald-700 dark:text-emerald-300 shrink-0"
                  title="រំលឹកជារៀងរាល់ឆ្នាំ"
                />
              </div>

              <p
                v-if="entry.item.event.notes"
                class="text-[11px] text-slate-700 dark:text-slate-300 truncate mt-0.5"
              >
                {{ entry.item.event.notes }}
              </p>
              <p class="text-[10px] sm:text-[11px] text-slate-600 dark:text-slate-400 font-normal mt-0.5">
                {{ entry.item.dayDetail.formattedShortKhmer }} • {{ entry.item.dayDetail.khmer.animalYearName }}
              </p>
            </div>
          </div>

          <ChevronRight
            class="h-4 w-4 sm:h-4.5 sm:w-4.5 text-emerald-700/70 dark:text-emerald-400/75 group-hover:text-emerald-900 dark:group-hover:text-emerald-200 group-hover:translate-x-0.5 transition-all shrink-0"
          />
        </button>
      </template>
    </div>
  </div>
</template>
