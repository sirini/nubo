<template>
  <Dialog v-if="popup" :key="popup.uid" open @update:open="close">
    <DialogContent class="flex max-h-[85dvh] flex-col gap-0 p-0 sm:max-w-md" :aria-describedby="undefined" @open-auto-focus="focusClose">
      <DialogHeader class="border-b px-5 py-4 pr-12 text-left">
        <DialogTitle class="break-words text-base leading-6">{{ recoverChars(popup.title) }}</DialogTitle>
      </DialogHeader>
      <!-- eslint-disable-next-line vue/no-v-html -- 관리자가 쓴 공지도 useSanitize()로 정제한다. -->
      <div class="nubo min-h-0 flex-1 overflow-y-auto break-words px-5 py-4 text-sm leading-7" v-html="sanitize(popup.content)"></div>
      <div class="flex items-center justify-between gap-3 border-t px-3 py-2.5">
        <Button type="button" variant="ghost" size="sm" class="text-muted-foreground" @click="skipToday">{{ t("site.skipToday") }}</Button>
        <Button ref="closeButton" type="button" size="sm" variant="outline" @click="close">{{ t("common.close") }}</Button>
      </div>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import "~/assets/css/editor.scss"
import { kstDate } from "~/utils/legalVersions"
import { parseSitePopups, pickPopup } from "~/utils/siteMenu"
import { noticeAllowed } from "~/utils/siteNotice"

// 관리자가 기간을 정해 띄우는 공지 창. 여러 개면 하나를 닫을 때마다 다음 것이 열린다.
const HIDDEN_KEY = "nubo-popup-hidden"

const { t } = useI18n()
const { sanitize } = useSanitize()
const route = useRoute()
const { values } = useSiteNotices()
const { needsAgreement } = useConsent()
// 무심코 누른 엔터가 "오늘 하루 보지 않기"가 되지 않게 한다.
const closeButton = ref<{ $el: HTMLElement }>()
const focusClose = (event: Event) => {
  event.preventDefault()
  closeButton.value?.$el.focus()
}
const closed = useState<number[]>("closed-popups", () => [])

// { 날짜, 그날 그만 보기로 한 창 }
const readHidden = (): number[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(HIDDEN_KEY) ?? "null")
    return saved?.date === kstDate() && Array.isArray(saved.uids) ? saved.uids : []
  } catch {
    return []
  }
}
const hidden = ref(readHidden())

const popup = computed(() =>
  noticeAllowed(route.path) && !needsAgreement.value
    ? pickPopup(parseSitePopups(values.value.sitePopups), route.path, Date.now(), [...closed.value, ...hidden.value])
    : undefined,
)
const close = () => {
  if (popup.value) closed.value = [...closed.value, popup.value.uid]
}
const skipToday = () => {
  if (!popup.value) return
  hidden.value = [...hidden.value, popup.value.uid]
  try {
    localStorage.setItem(HIDDEN_KEY, JSON.stringify({ date: kstDate(), uids: hidden.value }))
  } catch {
    // 저장할 수 없으면 이번 방문 동안만 닫힌다.
  }
}
</script>
