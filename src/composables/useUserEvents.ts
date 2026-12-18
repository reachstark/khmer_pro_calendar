import { ref, computed } from 'vue'
import { getKhmerDayDetail, type KhmerDayDetail } from '@/utils/khmerCalendar'

export type UserEventCategory = 'personal' | 'family' | 'work' | 'ceremony'

export interface UserCalendarEvent {
  id: string
  title: string
  dateIso: string // YYYY-MM-DD
  time?: string // HH:mm (optional)
  category: UserEventCategory
  notes?: string
  repeatYearly: boolean
  createdAt: string
  updatedAt: string
}

export interface UserEventBackupPayload {
  app: 'khmer_pro_calendar'
  schemaVersion: 1
  exportedAt: string
  count: number
  events: UserCalendarEvent[]
}

export interface MonthUserEventItem {
  event: UserCalendarEvent
  effectiveDay: number
  effectiveIsoDate: string
  dayDetail: KhmerDayDetail
}

export interface UserEventInput {
  title: string
  dateIso: string
  time?: string
  category: UserEventCategory
  notes?: string
  repeatYearly?: boolean
}

export interface ImportEventsResult {
  ok: boolean
  importedCount: number
  totalCount: number
  mode: 'merge' | 'replace'
  messageKh: string
}

export const USER_EVENT_CATEGORIES: {
  id: UserEventCategory
  labelKh: string
  labelEn: string
  badgeClass: string
  dotClass: string
}[] = [
  {
    id: 'personal',
    labelKh: 'ផ្ទាល់ខ្លួន',
    labelEn: 'Personal',
    badgeClass:
      'border-emerald-500/35 bg-emerald-500/15 text-emerald-900 dark:border-emerald-400/40 dark:bg-emerald-400/15 dark:text-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  {
    id: 'family',
    labelKh: 'គ្រួសារ',
    labelEn: 'Family',
    badgeClass:
      'border-amber-500/40 bg-amber-500/15 text-amber-950 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-200',
    dotClass: 'bg-amber-500',
  },
  {
    id: 'work',
    labelKh: 'ការងារ',
    labelEn: 'Work',
    badgeClass:
      'border-sky-500/35 bg-sky-500/15 text-sky-900 dark:border-sky-400/40 dark:bg-sky-400/15 dark:text-sky-200',
    dotClass: 'bg-sky-500',
  },
  {
    id: 'ceremony',
    labelKh: 'កម្មវិធីបុណ្យ',
    labelEn: 'Ceremony',
    badgeClass:
      'border-amber-600/35 bg-orange-500/15 text-orange-950 dark:border-orange-400/40 dark:bg-orange-400/15 dark:text-orange-200',
    dotClass: 'bg-orange-500',
  },
]

const STORAGE_KEY = 'khmer_calendar_user_events_v1'
const VALID_CATEGORIES = new Set<UserEventCategory>(['personal', 'family', 'work', 'ceremony'])

const userEvents = ref<UserCalendarEvent[]>([])
const isEventModalOpen = ref(false)
const editingEvent = ref<UserCalendarEvent | null>(null)
const prefillDateIso = ref<string>(formatTodayIso())
const shouldFocusBackupInSettings = ref(false)

let isInitialized = false

function formatTodayIso(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

export function isValidIsoDateString(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false
  }
  const probe = new Date(year, month - 1, day)
  return (
    probe.getFullYear() === year && probe.getMonth() === month - 1 && probe.getDate() === day
  )
}

export function isValidTimeString(value: string): boolean {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(value)
}

function generateEventId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `evt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`
}

function sanitizeStoredEvent(raw: unknown): UserCalendarEvent | null {
  if (!raw || typeof raw !== 'object') return null
  const record = raw as Record<string, unknown>

  const title = typeof record.title === 'string' ? record.title.trim().slice(0, 120) : ''
  const dateIso = typeof record.dateIso === 'string' ? record.dateIso.trim() : ''
  if (!title || !isValidIsoDateString(dateIso)) {
    return null
  }

  const id =
    typeof record.id === 'string' && record.id.trim().length > 0
      ? record.id.trim()
      : generateEventId()

  const rawTime = typeof record.time === 'string' ? record.time.trim() : ''
  const time = rawTime && isValidTimeString(rawTime) ? rawTime : undefined

  const rawCategory = record.category as UserEventCategory
  const category: UserEventCategory = VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'personal'

  const rawNotes = typeof record.notes === 'string' ? record.notes.trim().slice(0, 400) : ''
  const notes = rawNotes.length > 0 ? rawNotes : undefined

  const repeatYearly = Boolean(record.repeatYearly)
  const nowIso = new Date().toISOString()
  const createdAt =
    typeof record.createdAt === 'string' && record.createdAt.trim().length > 0
      ? record.createdAt
      : nowIso
  const updatedAt =
    typeof record.updatedAt === 'string' && record.updatedAt.trim().length > 0
      ? record.updatedAt
      : createdAt

  return {
    id,
    title,
    dateIso,
    time,
    category,
    notes,
    repeatYearly,
    createdAt,
    updatedAt,
  }
}

function sortEventsList(events: UserCalendarEvent[]): UserCalendarEvent[] {
  return [...events].sort((a, b) => {
    if (a.dateIso !== b.dateIso) return a.dateIso.localeCompare(b.dateIso)
    const timeA = a.time ?? '99:99'
    const timeB = b.time ?? '99:99'
    if (timeA !== timeB) return timeA.localeCompare(timeB)
    return a.title.localeCompare(b.title)
  })
}

function persistEvents() {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userEvents.value))
  } catch {
    // Ignore storage quota errors safely
  }
}

function loadFromLocalStorage() {
  if (typeof window === 'undefined') return
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      userEvents.value = []
      return
    }
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      userEvents.value = []
      return
    }
    const valid: UserCalendarEvent[] = []
    const seenIds = new Set<string>()
    for (const item of parsed) {
      const sanitized = sanitizeStoredEvent(item)
      if (sanitized && !seenIds.has(sanitized.id)) {
        seenIds.add(sanitized.id)
        valid.push(sanitized)
      }
    }
    userEvents.value = sortEventsList(valid)
  } catch {
    userEvents.value = []
  }
}

function ensureInitialized() {
  if (isInitialized || typeof window === 'undefined') return
  isInitialized = true
  loadFromLocalStorage()
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      loadFromLocalStorage()
    }
  })
}

function resolveEffectiveDayInMonth(
  event: UserCalendarEvent,
  targetYear: number,
  targetMonth1Based: number,
): number | null {
  const parts = event.dateIso.split('-')
  const evtYear = Number(parts[0])
  const evtMonth = Number(parts[1])
  const evtDay = Number(parts[2])

  if (evtMonth !== targetMonth1Based) return null

  if (!event.repeatYearly) {
    return evtYear === targetYear ? evtDay : null
  }

  // Annual recurrence: handle Feb 29 on non-leap years gracefully on Feb 28
  if (evtMonth === 2 && evtDay === 29 && !isLeapYear(targetYear)) {
    return 28
  }
  return evtDay
}

export function getCategoryMeta(category: UserEventCategory) {
  return USER_EVENT_CATEGORIES.find((c) => c.id === category) ?? USER_EVENT_CATEGORIES[0]!
}

export function useUserEvents() {
  ensureInitialized()

  const totalEventsCount = computed(() => userEvents.value.length)

  function getEventsForDay(
    year: number,
    month1Based: number,
    day: number,
  ): UserCalendarEvent[] {
    const matches = userEvents.value.filter(
      (evt) => resolveEffectiveDayInMonth(evt, year, month1Based) === day,
    )
    return matches.sort((a, b) => {
      const timeA = a.time ?? '99:99'
      const timeB = b.time ?? '99:99'
      if (timeA !== timeB) return timeA.localeCompare(timeB)
      return a.title.localeCompare(b.title)
    })
  }

  function getEventsForMonth(year: number, monthIndex0Based: number): MonthUserEventItem[] {
    const month1Based = monthIndex0Based + 1
    const items: MonthUserEventItem[] = []

    for (const evt of userEvents.value) {
      const effectiveDay = resolveEffectiveDayInMonth(evt, year, month1Based)
      if (effectiveDay !== null) {
        const effectiveIsoDate = `${year}-${String(month1Based).padStart(2, '0')}-${String(effectiveDay).padStart(2, '0')}`
        const dayDetail = getKhmerDayDetail(new Date(year, monthIndex0Based, effectiveDay))
        items.push({
          event: evt,
          effectiveDay,
          effectiveIsoDate,
          dayDetail,
        })
      }
    }

    return items.sort((a, b) => {
      if (a.effectiveDay !== b.effectiveDay) return a.effectiveDay - b.effectiveDay
      const timeA = a.event.time ?? '99:99'
      const timeB = b.event.time ?? '99:99'
      if (timeA !== timeB) return timeA.localeCompare(timeB)
      return a.event.title.localeCompare(b.event.title)
    })
  }

  function addEvent(input: UserEventInput): { ok: true; event: UserCalendarEvent } | { ok: false; errorKh: string } {
    const title = input.title.trim().slice(0, 120)
    if (!title) {
      return { ok: false, errorKh: 'សូមបញ្ចូលចំណងជើងព្រឹត្តិការណ៍។' }
    }
    if (!isValidIsoDateString(input.dateIso)) {
      return { ok: false, errorKh: 'កាលបរិច្ឆេទមិនត្រឹមត្រូវទេ សូមជ្រើសរើសម្តងទៀត។' }
    }
    const cleanTime = input.time?.trim() || undefined
    if (cleanTime && !isValidTimeString(cleanTime)) {
      return { ok: false, errorKh: 'ទម្រង់ម៉ោងមិនត្រឹមត្រូវទេ (HH:mm)។' }
    }

    const nowIso = new Date().toISOString()
    const newEvent: UserCalendarEvent = {
      id: generateEventId(),
      title,
      dateIso: input.dateIso,
      time: cleanTime,
      category: VALID_CATEGORIES.has(input.category) ? input.category : 'personal',
      notes: input.notes?.trim() ? input.notes.trim().slice(0, 400) : undefined,
      repeatYearly: Boolean(input.repeatYearly),
      createdAt: nowIso,
      updatedAt: nowIso,
    }

    userEvents.value = sortEventsList([...userEvents.value, newEvent])
    persistEvents()
    return { ok: true, event: newEvent }
  }

  function updateEvent(
    id: string,
    input: UserEventInput,
  ): { ok: true; event: UserCalendarEvent } | { ok: false; errorKh: string } {
    const existing = userEvents.value.find((e) => e.id === id)
    if (!existing) {
      return { ok: false, errorKh: 'រកមិនឃើញព្រឹត្តិការណ៍ដែលត្រូវកែប្រែទេ។' }
    }

    const title = input.title.trim().slice(0, 120)
    if (!title) {
      return { ok: false, errorKh: 'សូមបញ្ចូលចំណងជើងព្រឹត្តិការណ៍។' }
    }
    if (!isValidIsoDateString(input.dateIso)) {
      return { ok: false, errorKh: 'កាលបរិច្ឆេទមិនត្រឹមត្រូវទេ សូមជ្រើសរើសម្តងទៀត។' }
    }
    const cleanTime = input.time?.trim() || undefined
    if (cleanTime && !isValidTimeString(cleanTime)) {
      return { ok: false, errorKh: 'ទម្រង់ម៉ោងមិនត្រឹមត្រូវទេ (HH:mm)។' }
    }

    const updated: UserCalendarEvent = {
      ...existing,
      title,
      dateIso: input.dateIso,
      time: cleanTime,
      category: VALID_CATEGORIES.has(input.category) ? input.category : 'personal',
      notes: input.notes?.trim() ? input.notes.trim().slice(0, 400) : undefined,
      repeatYearly: Boolean(input.repeatYearly),
      updatedAt: new Date().toISOString(),
    }

    userEvents.value = sortEventsList(
      userEvents.value.map((item) => (item.id === id ? updated : item)),
    )
    persistEvents()
    return { ok: true, event: updated }
  }

  function deleteEvent(id: string): boolean {
    const before = userEvents.value.length
    userEvents.value = userEvents.value.filter((item) => item.id !== id)
    if (userEvents.value.length !== before) {
      persistEvents()
      return true
    }
    return false
  }

  function clearAllEvents() {
    userEvents.value = []
    persistEvents()
  }

  function createEventsBackupPayload(): UserEventBackupPayload {
    return {
      app: 'khmer_pro_calendar',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      count: userEvents.value.length,
      events: userEvents.value,
    }
  }

  function downloadEventsBackup(): { ok: boolean; count: number; filename: string } {
    const payload = createEventsBackupPayload()
    const dateStamp = formatTodayIso()
    const filename = `khmer-calendar-events-${dateStamp}.json`

    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return { ok: false, count: payload.count, filename }
    }

    const jsonText = JSON.stringify(payload, null, 2)
    const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    setTimeout(() => URL.revokeObjectURL(url), 1000)

    return { ok: true, count: payload.count, filename }
  }

  function importEventsBackupJson(
    rawJson: string,
    mode: 'merge' | 'replace' = 'merge',
  ): ImportEventsResult {
    let parsed: unknown
    try {
      parsed = JSON.parse(rawJson)
    } catch {
      return {
        ok: false,
        importedCount: 0,
        totalCount: userEvents.value.length,
        mode,
        messageKh: 'ឯកសារមិនមែនជាទម្រង់ JSON ត្រឹមត្រូវទេ។ សូមជ្រើសរើសឯកសារបម្រុងទុកប្រតិទិនខ្មែរ។',
      }
    }

    let rawEventsList: unknown[] | null = null
    if (Array.isArray(parsed)) {
      rawEventsList = parsed
    } else if (parsed && typeof parsed === 'object') {
      const obj = parsed as Record<string, unknown>
      if (Array.isArray(obj.events)) {
        rawEventsList = obj.events
      }
    }

    if (!rawEventsList) {
      return {
        ok: false,
        importedCount: 0,
        totalCount: userEvents.value.length,
        mode,
        messageKh: 'រកមិនឃើញបញ្ជីព្រឹត្តិការណ៍ក្នុងឯកសារនេះទេ។ សូមពិនិត្យឯកសារម្តងទៀត។',
      }
    }

    const importedValid: UserCalendarEvent[] = []
    const seenImportedIds = new Set<string>()
    for (const item of rawEventsList) {
      const sanitized = sanitizeStoredEvent(item)
      if (sanitized && !seenImportedIds.has(sanitized.id)) {
        seenImportedIds.add(sanitized.id)
        importedValid.push(sanitized)
      }
    }

    if (rawEventsList.length > 0 && importedValid.length === 0) {
      return {
        ok: false,
        importedCount: 0,
        totalCount: userEvents.value.length,
        mode,
        messageKh: 'ទិន្នន័យព្រឹត្តិការណ៍ក្នុងឯកសារមិនត្រឹមត្រូវ ឬខូចទ្រង់ទ្រាយ។',
      }
    }

    if (mode === 'replace') {
      userEvents.value = sortEventsList(importedValid)
      persistEvents()
      return {
        ok: true,
        importedCount: importedValid.length,
        totalCount: userEvents.value.length,
        mode,
        messageKh: `បានស្តារ និងជំនួសព្រឹត្តិការណ៍ចំនួន ${importedValid.length} ដោយជោគជ័យ។`,
      }
    }

    // Merge mode: update existing IDs and add new IDs
    const mergedMap = new Map<string, UserCalendarEvent>()
    for (const existing of userEvents.value) {
      mergedMap.set(existing.id, existing)
    }
    for (const incoming of importedValid) {
      mergedMap.set(incoming.id, incoming)
    }

    userEvents.value = sortEventsList(Array.from(mergedMap.values()))
    persistEvents()

    return {
      ok: true,
      importedCount: importedValid.length,
      totalCount: userEvents.value.length,
      mode,
      messageKh: `បានបញ្ចូលព្រឹត្តិការណ៍ចំនួន ${importedValid.length} (សរុបបច្ចុប្បន្ន ${userEvents.value.length}) ដោយជោគជ័យ។`,
    }
  }

  function openCreateEventModal(dateIso?: string) {
    editingEvent.value = null
    prefillDateIso.value = dateIso && isValidIsoDateString(dateIso) ? dateIso : formatTodayIso()
    isEventModalOpen.value = true
  }

  function openEditEventModal(event: UserCalendarEvent) {
    editingEvent.value = event
    prefillDateIso.value = event.dateIso
    isEventModalOpen.value = true
  }

  function closeEventModal() {
    isEventModalOpen.value = false
    editingEvent.value = null
  }

  return {
    userEvents,
    totalEventsCount,
    isEventModalOpen,
    editingEvent,
    prefillDateIso,
    shouldFocusBackupInSettings,
    getEventsForDay,
    getEventsForMonth,
    addEvent,
    updateEvent,
    deleteEvent,
    clearAllEvents,
    createEventsBackupPayload,
    downloadEventsBackup,
    importEventsBackupJson,
    openCreateEventModal,
    openEditEventModal,
    closeEventModal,
  }
}
