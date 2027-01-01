<template>
  <div v-if="editing" class="space-y-4">
    <label class="block text-sm font-medium">제목<Input v-model="editing.title" maxlength="60" placeholder="예: 3월 정기 모임 안내" class="mt-1.5 h-9" /></label>
    <NuboTiptapEditor v-model="editing.content" :config="BOARD_CONFIG" />
    <div class="grid gap-4 sm:grid-cols-2">
      <label class="block text-sm font-medium">시작<Input v-model="starts" type="datetime-local" class="mt-1.5 h-9" /><span class="mt-1 block font-normal text-muted-foreground">비워 두면 바로 시작합니다.</span></label>
      <label class="block text-sm font-medium">끝<Input v-model="ends" type="datetime-local" class="mt-1.5 h-9" /><span class="mt-1 block font-normal text-muted-foreground">비워 두면 끌 때까지 보입니다.</span></label>
    </div>
    <p v-if="isBackwards" role="alert" class="text-sm text-destructive">끝나는 때가 시작하는 때보다 빠릅니다.</p>
    <label class="flex cursor-pointer items-start gap-3 text-sm">
      <Checkbox v-model="editing.homeOnly" class="mt-0.5" />
      <span><span class="block font-medium">첫 화면에서만 보이기</span><span class="block text-muted-foreground">끄면 글을 읽으러 바로 들어온 방문자에게도 보입니다. 로그인, 글쓰기, 관리 화면에는 나오지 않습니다.</span></span>
    </label>
    <div class="flex flex-wrap justify-between gap-2 border-t pt-4">
      <Button type="button" variant="ghost" @click="editing = null">목록으로</Button>
      <Button type="button" :disabled="isBusy || isBackwards || !editing.title.trim() || !hasContent" @click="finish">저장</Button>
    </div>
  </div>

  <div v-else class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <p class="text-sm leading-6 text-muted-foreground">정한 기간 동안 화면 가운데에 뜨는 안내입니다. 방문자는 오늘 하루 보지 않기를 고를 수 있습니다. 여러 개면 위에 있는 것부터 하나씩 보입니다.</p>
      <Button type="button" size="sm" :disabled="!isLoaded || popups.length >= 10" @click="open()"><PlusIcon class="size-4" />새 공지 창</Button>
    </div>
    <ul v-if="popups.length" class="divide-y rounded-md border">
      <li v-for="(popup, index) in popups" :key="popup.uid" class="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 text-sm">
        <div class="min-w-0 flex-1 basis-48">
          <p class="break-words font-medium">{{ popup.title }}</p>
          <p class="text-muted-foreground">{{ state(popup) }}</p>
        </div>
        <div class="flex flex-wrap items-center gap-1">
          <Button type="button" size="icon" variant="ghost" class="size-8" :aria-label="`${popup.title} 위로`" :disabled="isBusy || index === 0" @click="save(moved(popups, index, -1))"><ArrowUpIcon class="size-4" /></Button>
          <Button type="button" size="icon" variant="ghost" class="size-8" :aria-label="`${popup.title} 아래로`" :disabled="isBusy || index === popups.length - 1" @click="save(moved(popups, index, 1))"><ArrowDownIcon class="size-4" /></Button>
          <Button type="button" size="sm" variant="ghost" :disabled="isBusy" @click="save(popups.map((item) => (item === popup ? { ...item, enabled: !item.enabled } : item)))">{{ popup.enabled ? "끄기" : "켜기" }}</Button>
          <Button type="button" size="sm" variant="ghost" class="text-destructive" :disabled="isBusy" @click="ask(popup)">지우기</Button>
          <Button type="button" size="sm" variant="outline" @click="open(popup)">고치기</Button>
        </div>
      </li>
    </ul>
    <p v-else-if="isLoaded" class="rounded-md border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">공지 창이 없습니다.</p>
    <CommonVConfirmDialog v-model="isAsking" title="공지 창 지우기" :desc="`'${asked?.title}' 공지 창을 지웁니다. 잠시 보이지 않게 하려면 끄기를 누르세요.`" cancel-text="취소" confirm-text="지우기" @confirm="save(popups.filter((item) => item !== asked))" />
  </div>
</template>

<script setup lang="ts">
import { ArrowDownIcon, ArrowUpIcon, PlusIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import NuboTiptapEditor from "~/components/editor/NuboTiptapEditor.vue"
import { BOARD_CONFIG } from "~/types/board"
import type { SitePopup } from "~/types/site"
import { moved } from "~/utils/siteMenu"

const { t } = useI18n()
const { loadPopups, savePopups } = useSiteAdmin()
const popups = ref<SitePopup[]>([])
const editing = ref<SitePopup | null>(null)
const asked = ref<SitePopup>()
const starts = ref("")
const ends = ref("")
const isLoaded = ref(false)
const isBusy = ref(false)
const isAsking = ref(false)

// 입력 칸은 보는 사람의 시간대를 쓴다.
const toInput = (time: number) => (time ? new Date(time - new Date(time).getTimezoneOffset() * 60_000).toISOString().slice(0, 16) : "")
const toTime = (value: string) => (value ? new Date(value).getTime() : 0)
const isBackwards = computed(() => !!ends.value && toTime(ends.value) <= toTime(starts.value))
const hasContent = computed(() => /<(img|iframe|hr)\b/.test(editing.value?.content ?? "") || !!editing.value?.content.replace(/<[^>]+>|&nbsp;/g, "").trim())

const state = (popup: SitePopup) => {
  const now = Date.now()
  const where = popup.homeOnly ? "첫 화면" : "모든 화면"
  if (!popup.enabled) return `꺼짐, ${where}`
  if (popup.ends && popup.ends <= now) return `${dateFull(popup.ends)}에 끝남`
  if (popup.starts > now) return `${dateFull(popup.starts)}부터 보임, ${where}`
  return `보이는 중, ${where}${popup.ends ? `, ${dateFull(popup.ends)}까지` : ""}`
}
const open = (popup?: SitePopup) => {
  editing.value = popup ? { ...popup } : { uid: 0, title: "", content: "", starts: 0, ends: 0, enabled: true, homeOnly: true }
  starts.value = toInput(editing.value.starts)
  ends.value = toInput(editing.value.ends)
}
const show = (items: SitePopup[]) => {
  popups.value = items.map((item) => ({ ...item, title: recoverChars(item.title) }))
}
const save = async (items: SitePopup[]) => {
  isBusy.value = true
  try {
    const response = await savePopups(items)
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    show(response.result)
    toast.success("저장했습니다. 방문자에게는 길어도 1분 안에 바뀝니다")
    return true
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    isBusy.value = false
  }
}
const finish = async () => {
  if (!editing.value) return
  const popup = { ...editing.value, starts: toTime(starts.value), ends: toTime(ends.value) }
  const next = popup.uid ? popups.value.map((item) => (item.uid === popup.uid ? popup : item)) : [popup, ...popups.value]
  if (await save(next)) editing.value = null
}
const ask = (popup: SitePopup) => {
  asked.value = popup
  isAsking.value = true
}
onMounted(async () => {
  const response = await loadPopups().catch(() => null)
  if (!response?.success) return void toast.error(apiErrorText(response?.error, t))
  show(response.result)
  isLoaded.value = true
})
</script>
