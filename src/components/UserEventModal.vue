<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  X,
  CalendarPlus,
  Clock,
  Repeat,
  Trash2,
  Check,
  AlertCircle,
  CalendarDays,
} from 'lucide-vue-next'
import {
  useUserEvents,
  USER_EVENT_CATEGORIES,
  isValidIsoDateString,
  type UserEventCategory,
} from '@/composables/useUserEvents'
import { getKhmerDayDetail } from '@/utils/khmerCalendar'

const {
  isEventModalOpen,
  editingEvent,
  prefillDateIso,
  addEvent,
  updateEvent,
  deleteEvent,
  closeEventModal,
} = useUserEvents()

const titleInput = ref('')
const dateIsoInput = ref('')
const timeInput = ref('')
const categoryInput = ref<UserEventCategory>('personal')
const notesInput = ref('')
const repeatYearlyInput = ref(false)
const formError = ref('')
const confirmDelete = ref(false)

watch(
  [isEventModalOpen, editingEvent, prefillDateIso],
  ([open]) => {
    if (!open) return
    formError.value = ''
    confirmDelete.value = false

    if (editingEvent.value) {
      titleInput.value = editingEvent.value.title
      dateIsoInput.value = editingEvent.value.dateIso
      timeInput.value = editingEvent.value.time ?? ''
      categoryInput.value = editingEvent.value.category
      notesInput.value = editingEvent.value.notes ?? ''
      repeatYearlyInput.value = editingEvent.value.repeatYearly
    } else {
      titleInput.value = ''
      dateIsoInput.value = prefillDateIso.value
      timeInput.value = ''
      categoryInput.value = 'personal'
      notesInput.value = ''
      repeatYearlyInput.value = false
    }
  },
  { immediate: true },
)

const selectedDateLunarPreview = computed(() => {
  if (!isValidIsoDateString(dateIsoInput.value)) return null
  const parts = dateIsoInput.value.split('-')
  const year = Number(parts[0])
  const month = Number(parts[1])
  const day = Number(parts[2])
  return getKhmerDayDetail(new Date(year, month - 1, day))
})

function handleSubmit() {
  formError.value = ''
  const payload = {
    title: titleInput.value,
    dateIso: dateIsoInput.value,
    time: timeInput.value,
    category: categoryInput.value,
    notes: notesInput.value,
    repeatYearly: repeatYearlyInput.value,
  }

  const result = editingEvent.value
    ? updateEvent(editingEvent.value.id, payload)
    : addEvent(payload)

  if (!result.ok) {
    formError.value = result.errorKh
    return
  }

  closeEventModal()
}

function handleDelete() {
  if (!editingEvent.value) return
  if (!confirmDelete.value) {
    confirmDelete.value = true
    return
  }
  deleteEvent(editingEvent.value.id)
  closeEventModal()
}
</script>

<template>
  <div
    v-if="isEventModalOpen"
    class="fixed inset-0 z-60 flex items-end sm:items-center justify-center sm:p-4 sm:pt-[max(1rem,env(safe-area-inset-top,0px))] sm:pb-[max(1rem,env(safe-area-inset-bottom,0px))] sm:pl-[max(1rem,env(safe-area-inset-left,0px))] sm:pr-[max(1rem,env(safe-area-inset-right,0px))]"
    role="dialog"
    aria-modal="true"
    aria-labelledby="user-event-modal-title"
  >
    <!-- Backdrop -->
    <div class="fixed inset-0 bg-slate-950/65 transition-opacity" @click="closeEventModal"></div>

    <!-- Modal Card -->
    <div
      class="relative z-10 w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-6 pl-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))] shadow-2xl dark:border-slate-700 dark:bg-slate-900 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200"
    >
      <!-- Header -->
      <div
        class="flex items-center justify-between gap-3 border-b border-slate-200/90 pb-3.5 dark:border-slate-800"
      >
        <div class="flex items-center gap-2.5 min-w-0">
          <div
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300 border border-emerald-500/30"
          >
            <CalendarPlus class="h-5 w-5" />
          </div>
          <div class="min-w-0">
            <h3
              id="user-event-modal-title"
              class="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug"
            >
              {{
                editingEvent
                  ? 'កែប្រែព្រឹត្តិការណ៍ផ្ទាល់ខ្លួន'
                  : 'បង្កើតព្រឹត្តិការណ៍ផ្ទាល់ខ្លួនថ្មី'
              }}
            </h3>
            <p class="text-[11px] text-slate-600 dark:text-slate-400">
              រក្សាទុកព្រឹត្តិការណ៍របស់អ្នក និងអាចបម្រុងទុក បានគ្រប់ពេល
            </p>
          </div>
        </div>

        <button
          type="button"
          @click="closeEventModal"
          aria-label="បិទផ្ទាំងបង្កើតព្រឹត្តិការណ៍"
          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors"
        >
          <X class="h-4 w-4" />
        </button>
      </div>

      <!-- Form -->
      <form class="mt-4 space-y-4" @submit.prevent="handleSubmit">
        <!-- Validation Error Alert -->
        <div
          v-if="formError"
          role="alert"
          class="flex items-start gap-2 rounded-xl border border-red-400 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-800 dark:border-red-500/60 dark:bg-red-950/60 dark:text-red-200"
        >
          <AlertCircle class="h-4 w-4 shrink-0 mt-0.5" />
          <span>{{ formError }}</span>
        </div>

        <!-- 1. Event Title -->
        <div>
          <label
            for="user-event-title"
            class="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5"
          >
            ចំណងជើងព្រឹត្តិការណ៍ <span class="text-red-600 dark:text-red-400">*</span>
          </label>
          <input
            id="user-event-title"
            v-model="titleInput"
            type="text"
            maxlength="120"
            required
            placeholder="ឧទាហរណ៍៖ បុណ្យខួបកំណើតម៉ាក់ ឬ ប្រជុំការងារ"
            class="w-full min-h-11 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
          />
        </div>

        <!-- 2. Date & Optional Time -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              for="user-event-date"
              class="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5"
            >
              កាលបរិច្ឆេទ <span class="text-red-600 dark:text-red-400">*</span>
            </label>
            <input
              id="user-event-date"
              v-model="dateIsoInput"
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              required
              class="w-full min-h-11 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900 focus:border-amber-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:[color-scheme:dark]"
            />
          </div>

          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label
                for="user-event-time"
                class="flex items-center gap-1 text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <Clock class="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                <span>ម៉ោង</span>
              </label>
              <button
                v-if="timeInput"
                type="button"
                @click="timeInput = ''"
                class="text-[11px] font-bold text-amber-700 hover:underline dark:text-amber-300 focus-visible:outline-2 focus-visible:outline-amber-500 rounded px-1"
              >
                សម្អាតម៉ោង
              </button>
            </div>
            <input
              id="user-event-time"
              v-model="timeInput"
              type="time"
              class="w-full min-h-11 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900 focus:border-amber-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:[color-scheme:dark]"
            />
          </div>
        </div>

        <!-- Live Khmer Lunar Preview for Selected Date -->
        <div
          v-if="selectedDateLunarPreview"
          class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-50/80 px-3 py-2 text-xs dark:border-amber-400/30 dark:bg-amber-500/10"
        >
          <div class="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-semibold">
            <CalendarDays class="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              ថ្ងៃ{{ selectedDateLunarPreview.khmer.dayOfWeekName }}
              {{ selectedDateLunarPreview.formattedShortKhmer }}
              • ឆ្នាំ{{ selectedDateLunarPreview.khmer.animalYearName }}
            </span>
          </div>
          <span
            v-if="selectedDateLunarPreview.isHolyDay"
            class="rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-900 dark:text-amber-200 border border-amber-500/30"
          >
            {{ selectedDateLunarPreview.holyDayLabel }}
          </span>
          <span
            v-else-if="selectedDateLunarPreview.holiday"
            class="rounded-md bg-red-500/15 px-2 py-0.5 text-[10px] font-bold text-red-800 dark:text-red-300 border border-red-500/25 truncate max-w-[180px]"
          >
            {{ selectedDateLunarPreview.holiday.titleKh }}
          </span>
        </div>

        <!-- 3. Category Selector -->
        <div>
          <span class="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
            ប្រភេទព្រឹត្តិការណ៍
          </span>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              v-for="cat in USER_EVENT_CATEGORIES"
              :key="cat.id"
              type="button"
              @click="categoryInput = cat.id"
              class="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500"
              :class="
                categoryInput === cat.id
                  ? cat.badgeClass + ' ring-1 ring-current shadow-2xs'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800'
              "
            >
              <span class="h-2 w-2 rounded-full shrink-0" :class="cat.dotClass"></span>
              <span class="truncate">{{ cat.labelKh }}</span>
            </button>
          </div>
        </div>

        <!-- 4. Repeat Yearly Toggle -->
        <div
          class="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/90 px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-800/60"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <Repeat class="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div class="min-w-0">
              <p class="text-xs font-bold text-slate-800 dark:text-slate-100">
                រំលឹកជារៀងរាល់ឆ្នាំ (Repeat Yearly)
              </p>
              <p class="text-[11px] text-slate-600 dark:text-slate-400">
                ស័ក្តិសមសម្រាប់ថ្ងៃខួបកំណើត ខួបអាពាហ៍ពិពាហ៍ ឬបុណ្យប្រចាំឆ្នាំ
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-label="រំលឹកជារៀងរាល់ឆ្នាំ"
            :aria-checked="repeatYearlyInput"
            @click="repeatYearlyInput = !repeatYearlyInput"
            class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
            :class="repeatYearlyInput ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'"
          >
            <span
              class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
              :class="repeatYearlyInput ? 'translate-x-5' : 'translate-x-0'"
            ></span>
          </button>
        </div>

        <!-- 5. Notes -->
        <div>
          <label
            for="user-event-notes"
            class="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5"
          >
            កំណត់សម្គាល់បន្ថែម
          </label>
          <textarea
            id="user-event-notes"
            v-model="notesInput"
            rows="2"
            maxlength="400"
            placeholder="ទីតាំង កម្មវិធី ឬចំណាំផ្សេងៗ..."
            class="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 resize-none"
          ></textarea>
        </div>

        <!-- Footer Actions -->
        <div
          class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800"
        >
          <button
            v-if="editingEvent"
            type="button"
            @click="handleDelete"
            class="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
            :class="
              confirmDelete
                ? 'border-red-600 bg-red-600 text-white hover:bg-red-700'
                : 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-500/40 dark:bg-red-950/50 dark:text-red-300 dark:hover:bg-red-950'
            "
          >
            <Trash2 class="h-4 w-4 shrink-0" />
            <span>{{ confirmDelete ? 'បញ្ជាក់ការលុប' : 'លុប' }}</span>
          </button>

          <div class="flex flex-1 items-center justify-end gap-2">
            <button
              type="button"
              @click="closeEventModal"
              class="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-slate-100 px-4 py-2 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              បោះបង់
            </button>

            <button
              type="submit"
              class="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-5 py-2 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-amber-400 shadow-sm active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 transition-all"
            >
              <Check class="h-4 w-4 shrink-0" />
              <span>{{ editingEvent ? 'រក្សាទុកការកែប្រែ' : 'រក្សាទុកព្រឹត្តិការណ៍' }}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  </div>
</template>
