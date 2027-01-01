<template>
  <Card v-if="muted">
    <CardHeader>
      <CardTitle class="flex items-center gap-2 text-base"><BellIcon class="size-4" />{{ t("notiSetting.title") }}</CardTitle>
      <CardDescription>{{ t("notiSetting.desc") }}</CardDescription>
    </CardHeader>
    <CardContent>
      <ul class="grid gap-x-8 sm:grid-cols-2">
        <li v-for="group in GROUPS" :key="group.label">
          <label class="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-sm">
            {{ t(group.label) }}
            <Switch :model-value="isOn(group.types)" @update:model-value="(on: boolean) => save(group.types, on)" />
          </label>
        </li>
      </ul>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { BellIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import type { MessageKey } from "~/locales"
import * as noti from "~/types/home"

const GROUPS: { label: MessageKey; types: number[] }[] = [
  { label: "notiSetting.like", types: [noti.NOTI_LIKE_POST, noti.NOTI_LIKE_COMMENT] },
  { label: "notiSetting.comment", types: [noti.NOTI_LEAVE_COMMENT, noti.NOTI_REPLY_COMMENT] },
  { label: "notiSetting.chat", types: [noti.NOTI_CHAT_MESSAGE] },
  { label: "notiSetting.trade", types: [noti.NOTI_TRADE_PRICE, noti.NOTI_TRADE_STATUS, noti.NOTI_TRADE_REQUEST, noti.NOTI_TRADE_CONFIRMED, noti.NOTI_TRADE_REVIEW] },
  { label: "notiSetting.deal", types: [noti.NOTI_DEAL_REPORT, noti.NOTI_DEAL_CLOSED, noti.NOTI_DEAL_POPULAR] },
  { label: "notiSetting.keyword", types: [noti.NOTI_KEYWORD] },
  { label: "notiSetting.reminder", types: [noti.NOTI_REMINDER, noti.NOTI_POST_PUBLISHED, noti.NOTI_PUBLISH_FAILED] },
  { label: "notiSetting.activity", types: [noti.NOTI_LEVEL_UP, noti.NOTI_SPOTLIGHT, noti.NOTI_STICKER_REVIEWED, noti.NOTI_SUGGESTION_REVIEWED] },
]

const { t } = useI18n()
const { loadMutedNoti, saveMutedNoti } = usePostTools()
const muted = ref<number[] | null>(null)
const isOn = (types: number[]) => !types.every((type) => muted.value?.includes(type))

onMounted(async () => {
  try {
    const response = await loadMutedNoti()
    if (response.success) muted.value = response.result.muted
  } catch {
    // 이 기능을 모르는 GOAPI라면 카드를 보여 주지 않는다.
  }
})
const save = async (types: number[], on: boolean) => {
  const before = muted.value ?? []
  const others = before.filter((type) => !types.includes(type))
  muted.value = on ? others : [...others, ...types]
  try {
    const response = await saveMutedNoti(muted.value)
    if (response.success) return
  } catch {
    // 아래에서 되돌린다.
  }
  muted.value = before
  toast.error(t("notiSetting.failed"))
}
</script>
