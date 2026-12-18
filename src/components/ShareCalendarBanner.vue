<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import {
  Copy,
  Check,
  Share2,
  Mail,
  Send,
  CalendarCheck,
  HeartHandshake,
} from 'lucide-vue-next'
import confetti from 'canvas-confetti'
import AppLogo from '@/components/AppLogo.vue'
import { useCalendarState } from '@/composables/useCalendarState'

const { todayDetail } = useCalendarState()

type ShareMoodId = 'friendly' | 'today' | 'holyday'

const activeMood = ref<ShareMoodId>('friendly')
const isLinkCopied = ref(false)
const copyError = ref(false)
const canNativeShare = ref(false)
const currentOriginUrl = ref('https://khmer-pro-calendar.vercel.app')
let copyResetTimer: ReturnType<typeof setTimeout> | null = null

const shareMoods: {
  id: ShareMoodId
  labelKh: string
}[] = [
  { id: 'friendly', labelKh: 'បបួលមិត្តភក្តិ' },
  { id: 'today', labelKh: 'ភ្ជាប់ថ្ងៃចន្ទគតិថ្ងៃនេះ' },
  { id: 'holyday', labelKh: 'រំលឹកថ្ងៃសីលគ្រួសារ' },
]

onMounted(() => {
  if (typeof window !== 'undefined' && window.location?.origin) {
    currentOriginUrl.value = window.location.origin
  }
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    canNativeShare.value = true
  }
})

onUnmounted(() => {
  if (copyResetTimer) clearTimeout(copyResetTimer)
})

const displayHost = computed(() => currentOriginUrl.value.replace(/^https?:\/\//, ''))

const shareTitle = 'ប្រតិទិនខ្មែរ | Khmer Lunar Calendar'

const shareMessage = computed(() => {
  if (activeMood.value === 'today') {
    return `ថ្ងៃនេះគឺ ${todayDetail.value.copyFormat} (${todayDetail.value.solarFullText}) • បើកមើលប្រតិទិនចន្ទគតិខ្មែរ ថ្ងៃសីល និងបុណ្យជាតិទាំងអស់គ្នា៖`
  }
  if (activeMood.value === 'holyday') {
    return 'ផ្ញើជូនគ្រួសារ និងមនុស្សជាទីស្រឡាញ់ សម្រាប់ឆែកមើលថ្ងៃសីល ៨កើត ១៥កើត និងពិធីបុណ្យប្រពៃណីខ្មែរ៖'
  }
  return 'នែ៎! មកមើលប្រតិទិនចន្ទគតិខ្មែរ ថ្ងៃសីល បុណ្យជាតិ និងឆ្នាំសត្វខ្មែរនៅទីនេះ ស្រួលមើល និងស្អាតណាស់៖'
})

const fullClipboardPayload = computed(() => `${shareMessage.value} ${currentOriginUrl.value}`)

const telegramShareHref = computed(
  () =>
    `https://t.me/share/url?url=${encodeURIComponent(currentOriginUrl.value)}&text=${encodeURIComponent(shareMessage.value)}`,
)

const facebookShareHref = computed(
  () => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentOriginUrl.value)}`,
)

const xShareHref = computed(
  () =>
    `https://x.com/intent/post?url=${encodeURIComponent(currentOriginUrl.value)}&text=${encodeURIComponent(shareMessage.value)}`,
)

const emailShareHref = computed(
  () =>
    `mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(`${shareMessage.value}\n${currentOriginUrl.value}`)}`,
)

async function handleCopyShare() {
  copyError.value = false
  const textToCopy = fullClipboardPayload.value

  try {
    await navigator.clipboard.writeText(textToCopy)
    triggerCopiedFeedback()
  } catch {
    try {
      const textarea = document.createElement('textarea')
      textarea.value = textToCopy
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(textarea)
      if (ok) {
        triggerCopiedFeedback()
      } else {
        copyError.value = true
      }
    } catch {
      copyError.value = true
    }
  }
}

function triggerCopiedFeedback() {
  isLinkCopied.value = true
  confetti({
    particleCount: 34,
    spread: 62,
    origin: { y: 0.82 },
    colors: ['#F59E0B', '#FBBF24', '#10B981', '#0EA5E9'],
  })
  if (copyResetTimer) clearTimeout(copyResetTimer)
  copyResetTimer = setTimeout(() => {
    isLinkCopied.value = false
  }, 2600)
}

async function handleNativeShare() {
  if (!canNativeShare.value) return
  try {
    await navigator.share({
      title: shareTitle,
      text: shareMessage.value,
      url: currentOriginUrl.value,
    })
  } catch {
    // User cancelled native share sheet
  }
}
</script>

<template>
  <section
    aria-labelledby="share-calendar-heading"
    class="group/postcard relative overflow-hidden rounded-3xl border-2 border-amber-300/85 bg-gradient-to-br from-amber-50/95 via-white to-sky-50/55 p-4 sm:p-6 shadow-lg shadow-amber-900/5 dark:border-amber-500/40 dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/35 dark:shadow-[0_16px_40px_-14px_rgba(0,0,0,0.75)]"
  >
    <!-- Decorative Cambodian Rumduol Watermark Ornament (Heritage Motif, pointer-events-none) -->
    <svg
      aria-hidden="true"
      viewBox="0 0 80 80"
      fill="none"
      class="pointer-events-none absolute -right-4 -top-4 h-24 w-24 text-amber-400/20 dark:text-amber-400/12 transition-transform duration-500 group-hover/postcard:rotate-12"
    >
      <path
        d="M40 8C45 22 58 24 68 18C62 28 64 41 76 46C62 51 58 63 64 73C54 67 41 69 36 80C31 66 19 62 9 68C15 58 13 45 2 40C16 35 20 23 14 13C24 19 35 19 40 8Z"
        fill="currentColor"
      />
      <circle cx="40" cy="44" r="9" fill="currentColor" />
    </svg>

    <!-- Upper Postcard Half: Tilted Postage Stamp + Headline + Greeting Mood Pills -->
    <div class="relative z-10 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div class="flex items-center gap-3.5 min-w-0">
          <!-- Playful Tilted Postage-Stamp Frame -->
          <div
            class="relative shrink-0 -rotate-3 rounded-2xl border-2 border-dashed border-amber-500/65 bg-white p-1.5 shadow-md shadow-amber-500/15 transition-transform duration-300 group-hover/postcard:rotate-1 group-hover/postcard:scale-105 dark:border-amber-400/55 dark:bg-slate-800"
          >
            <div class="h-11 w-11 sm:h-12 sm:w-12 rounded-xl overflow-hidden">
              <AppLogo class="h-full w-full" />
            </div>
          </div>

          <div class="min-w-0">
            <h2
              id="share-calendar-heading"
              class="text-sm sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug"
            >
              ផ្ញើប័ណ្ណប្រតិទិនខ្មែរជូនមិត្តភក្តិ និងគ្រួសារ!
            </h2>
            <p
              class="text-xs sm:text-[13px] font-medium text-slate-700 dark:text-slate-300 mt-0.5 leading-relaxed"
            >
              ជ្រើសរើសសារជូនពរដ៏រួសរាយ ខាងក្រោម ដើម្បីចែករំលែកថ្ងៃសីល និងបុណ្យជាតិខ្មែរ
            </p>
          </div>
        </div>
      </div>

      <!-- Interactive Greeting Mood Selector (3 Playful Khmer Modes) -->
      <div
        role="group"
        aria-label="ជ្រើសរើសរបៀបសារចែករំលែក"
        class="flex flex-wrap items-center gap-2"
      >
        <button
          v-for="mood in shareMoods"
          :key="mood.id"
          type="button"
          :aria-pressed="activeMood === mood.id"
          @click="activeMood = mood.id"
          class="inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
          :class="
            activeMood === mood.id
              ? 'border-amber-600 bg-amber-400 text-slate-950 shadow-xs -translate-y-0.5 dark:border-amber-300 dark:bg-amber-400 dark:text-slate-950'
              : 'border-amber-300/80 bg-white/90 text-slate-800 hover:border-amber-500 hover:bg-amber-50 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:border-amber-400/70 dark:hover:bg-slate-800'
          "
        >
          <Send v-if="mood.id === 'friendly'" class="h-3.5 w-3.5 shrink-0" />
          <CalendarCheck v-else-if="mood.id === 'today'" class="h-3.5 w-3.5 shrink-0" />
          <HeartHandshake v-else class="h-3.5 w-3.5 shrink-0" />
          <span>{{ mood.labelKh }}</span>
        </button>
      </div>

      <!-- Postcard Note Bubble + Tactile Copy Button -->
      <div
        class="rounded-2xl border border-amber-300/85 bg-white/95 p-3 sm:p-3.5 shadow-2xs dark:border-slate-700 dark:bg-slate-800/90"
      >
        <p
          class="select-text text-xs sm:text-[13px] font-medium text-slate-800 dark:text-slate-100 leading-relaxed"
        >
          «{{ shareMessage }}»
        </p>

        <div
          class="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2.5 border-t border-slate-200/80 dark:border-slate-700/80"
        >
          <div class="flex items-center gap-2 min-w-0">
            <span
              class="rounded-lg border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-extrabold text-amber-950 dark:border-amber-400/40 dark:bg-amber-400/20 dark:text-amber-200 shrink-0"
            >
              គេហទំព័រ
            </span>
            <span
              class="select-all truncate text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white"
              :title="currentOriginUrl"
            >
              {{ displayHost }}
            </span>
          </div>

          <!-- Tactile Press Copy CTA -->
          <button
            type="button"
            @click="handleCopyShare"
            class="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border-b-4 px-4 py-2 text-xs sm:text-sm font-extrabold transition-all active:translate-y-0.5 active:border-b-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
            :class="
              isLinkCopied
                ? 'border-emerald-700 bg-emerald-400 text-slate-950 dark:border-emerald-600 dark:bg-emerald-400 dark:text-slate-950'
                : 'border-amber-600 bg-amber-400 text-slate-950 hover:bg-amber-300 dark:border-amber-600 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300'
            "
          >
            <component :is="isLinkCopied ? Check : Copy" class="h-4 w-4 shrink-0" />
            <span>{{ isLinkCopied ? 'បានចម្លងទុករួចរាល់!' : 'ចម្លងសារ & តំណភ្ជាប់' }}</span>
          </button>
        </div>
      </div>

      <!-- Clipboard fallback error alert -->
      <div
        v-if="copyError"
        role="alert"
        class="rounded-xl border border-red-400 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-500/60 dark:bg-red-950/60 dark:text-red-200"
      >
        កម្មវិធីរុករកមិនអនុញ្ញាតឱ្យចម្លងស្វ័យប្រវត្តិទេ។ សូមជ្រើសរើស និងចម្លងតំណភ្ជាប់ខាងលើដោយផ្ទាល់៖
        <span class="font-bold underline select-all">{{ currentOriginUrl }}</span>
      </div>
    </div>

    <!-- Perforated Ticket Tear-Line with Side Punch Notches -->
    <div aria-hidden="true" class="relative my-4 flex items-center">
      <span
        class="absolute -left-7 h-5 w-5 rounded-full border-2 border-amber-300/85 bg-slate-50 dark:border-amber-500/40 dark:bg-slate-950"
      ></span>
      <div class="w-full border-t-2 border-dashed border-amber-300/85 dark:border-amber-500/35"></div>
      <span
        class="absolute -right-7 h-5 w-5 rounded-full border-2 border-amber-300/85 bg-slate-50 dark:border-amber-500/40 dark:bg-slate-950"
      ></span>
    </div>

    <!-- Lower Ticket Stub: Playful Stamp Tiles for Direct Channels -->
    <div class="relative z-10 space-y-2.5">
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <!-- Telegram -->
        <a
          :href="telegramShareHref"
          target="_blank"
          rel="noopener noreferrer"
          class="group flex min-h-13 items-center gap-2.5 rounded-2xl border border-sky-300/85 bg-white/95 px-3 py-2 text-left transition-all hover:-translate-y-0.5 hover:border-sky-500 hover:bg-sky-50 hover:shadow-sm active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 dark:border-slate-700 dark:bg-slate-800/95 dark:hover:border-sky-400 dark:hover:bg-slate-800"
        >
          <span
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-700 transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110 dark:bg-sky-400/20 dark:text-sky-300"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                d="M21.94 4.66a1.5 1.5 0 0 0-1.64-.28L2.93 11.45a1.42 1.42 0 0 0 .09 2.67l4.42 1.45 1.72 5.23a1.3 1.3 0 0 0 2.18.49l2.53-2.55 4.53 3.34a1.48 1.48 0 0 0 2.32-.9l2.68-15.17a1.5 1.5 0 0 0-.46-1.35ZM9.2 14.8l9.16-7.79-7.43 9.15-.29 3.16-1.44-4.52Z"
              />
            </svg>
          </span>
          <span class="min-w-0">
            <span class="block truncate text-xs font-extrabold text-slate-900 dark:text-white">
              Telegram
            </span>
            <span class="block truncate text-[10px] font-semibold text-slate-600 dark:text-slate-400">
              ផ្ញើក្នុងឆាត
            </span>
          </span>
        </a>

        <!-- Facebook -->
        <a
          :href="facebookShareHref"
          target="_blank"
          rel="noopener noreferrer"
          class="group flex min-h-13 items-center gap-2.5 rounded-2xl border border-amber-300/85 bg-white/95 px-3 py-2 text-left transition-all hover:-translate-y-0.5 hover:border-amber-500 hover:bg-amber-50 hover:shadow-sm active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 dark:border-slate-700 dark:bg-slate-800/95 dark:hover:border-amber-400 dark:hover:bg-slate-800"
        >
          <span
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-800 transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110 dark:bg-amber-400/20 dark:text-amber-300"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                d="M13.5 21v-7.7h2.6l.4-3h-3V8.4c0-.87.25-1.46 1.5-1.46h1.6V4.26A21.6 21.6 0 0 0 14.27 4c-2.3 0-3.87 1.4-3.87 3.98v2.32H7.8v3h2.6V21h3.1Z"
              />
            </svg>
          </span>
          <span class="min-w-0">
            <span class="block truncate text-xs font-extrabold text-slate-900 dark:text-white">
              Facebook
            </span>
            <span class="block truncate text-[10px] font-semibold text-slate-600 dark:text-slate-400">
              ចែករំលែកបន្ត
            </span>
          </span>
        </a>

        <!-- X (Twitter) -->
        <a
          :href="xShareHref"
          target="_blank"
          rel="noopener noreferrer"
          class="group flex min-h-13 items-center gap-2.5 rounded-2xl border border-slate-300 bg-white/95 px-3 py-2 text-left transition-all hover:-translate-y-0.5 hover:border-slate-500 hover:bg-slate-50 hover:shadow-sm active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 dark:border-slate-700 dark:bg-slate-800/95 dark:hover:border-slate-400 dark:hover:bg-slate-800"
        >
          <span
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-200/80 text-slate-800 transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110 dark:bg-slate-700 dark:text-slate-100"
          >
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
              />
            </svg>
          </span>
          <span class="min-w-0">
            <span class="block truncate text-xs font-extrabold text-slate-900 dark:text-white">
              X (Twitter)
            </span>
            <span class="block truncate text-[10px] font-semibold text-slate-600 dark:text-slate-400">
              បង្ហោះរហ័ស
            </span>
          </span>
        </a>

        <!-- Email -->
        <a
          :href="emailShareHref"
          class="group flex min-h-13 items-center gap-2.5 rounded-2xl border border-emerald-300/85 bg-white/95 px-3 py-2 text-left transition-all hover:-translate-y-0.5 hover:border-emerald-500 hover:bg-emerald-50 hover:shadow-sm active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 dark:border-slate-700 dark:bg-slate-800/95 dark:hover:border-emerald-400 dark:hover:bg-slate-800"
        >
          <span
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-800 transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110 dark:bg-emerald-400/20 dark:text-emerald-300"
          >
            <Mail class="h-4 w-4" />
          </span>
          <span class="min-w-0">
            <span class="block truncate text-xs font-extrabold text-slate-900 dark:text-white">
              អ៊ីមែល
            </span>
            <span class="block truncate text-[10px] font-semibold text-slate-600 dark:text-slate-400">
              ផ្ញើជូនគ្រួសារ
            </span>
          </span>
        </a>
      </div>

      <!-- Native Device Share Sheet Button (Rendered only when Web Share API is available) -->
      <button
        v-if="canNativeShare"
        type="button"
        @click="handleNativeShare"
        class="group flex w-full min-h-11 items-center justify-center gap-2 rounded-2xl border border-amber-500/50 bg-amber-500/15 px-4 py-2.5 text-xs font-extrabold text-amber-950 transition-colors hover:border-amber-500 hover:bg-amber-400 hover:text-slate-950 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 dark:border-amber-400/45 dark:bg-amber-400/15 dark:text-amber-200 dark:hover:border-amber-400 dark:hover:bg-amber-400 dark:hover:text-slate-950"
      >
        <Share2
          class="h-4 w-4 shrink-0 text-amber-700 transition-colors group-hover:text-slate-950 dark:text-amber-300 dark:group-hover:text-slate-950"
        />
        <span>ចែករំលែកតាមកម្មវិធីលើទូរស័ព្ទ (More Apps)</span>
      </button>
    </div>
  </section>
</template>
