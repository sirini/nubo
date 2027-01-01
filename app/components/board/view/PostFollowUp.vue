<template>
  <PostShareButton />
  <!-- 누가 눌렀는지 남는 기능은 익명 게시판에 두지 않는다. -->
  <template v-if="!view.config?.anonymous">
    <ScrapButton />
    <PostReactors />
    <PostRevisions />
  </template>
  <DropdownMenu v-if="auth.isLoggedIn && view.post.uid > 0 && !view.config?.anonymous" @update:open="(open) => open && load()">
    <DropdownMenuTrigger as-child>
      <Button type="button" variant="ghost" size="sm" class="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground">
        <AlarmClockIcon class="size-3.5" /> {{ t("followup.action") }}
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" class="w-64">
      <p v-if="!state" class="px-2 py-3 text-center text-xs text-muted-foreground">{{ failed ? t("followup.failed") : t("common.loading") }}</p>
      <template v-else>
        <DropdownMenuLabel class="text-xs font-medium text-muted-foreground">
          {{ state.remindAt ? t("followup.reminding", { date: dateFull(state.remindAt) }) : t("followup.remindTitle") }}
        </DropdownMenuLabel>
        <DropdownMenuItem v-for="choice in choices" :key="choice.label" class="cursor-pointer" @select="remind(choice.at)">{{ t(choice.label) }}</DropdownMenuItem>
        <DropdownMenuItem v-if="state.remindAt" class="cursor-pointer text-destructive focus:text-destructive" @select="remind(0)">{{ t("followup.cancel") }}</DropdownMenuItem>
        <template v-if="state.canSpotlight || state.spotlightEnds">
          <DropdownMenuSeparator />
          <DropdownMenuItem v-if="state.canSpotlight" class="cursor-pointer items-start" @select="spotlight(true)">
            <span>
              {{ t("followup.spotlight") }}
              <span class="mt-0.5 block text-xs leading-5 text-muted-foreground">{{ t("followup.spotlightHint") }}</span>
            </span>
          </DropdownMenuItem>
          <template v-else>
            <p class="px-2 py-1.5 text-xs text-muted-foreground">{{ t("followup.spotlit", { date: dateFull(state.spotlightEnds) }) }}</p>
            <DropdownMenuItem v-if="state.canManage" class="cursor-pointer" @select="spotlight(false)">{{ t("followup.spotlightOff") }}</DropdownMenuItem>
          </template>
        </template>
      </template>
    </DropdownMenuContent>
  </DropdownMenu>
</template>

<script setup lang="ts">
import { AlarmClockIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import type { MessageKey } from "~/locales"
import { useNuboViewContext } from "~/providers/contexts/view"
import type { PostFollowUp } from "~/types/followup"
import PostReactors from "./PostReactors.vue"
import PostRevisions from "./PostRevisions.vue"
import PostShareButton from "./PostShareButton.vue"
import ScrapButton from "./ScrapButton.vue"

const DAY = 24 * 60 * 60 * 1000
const { t } = useI18n()
const auth = useAuthStore()
const { view } = useNuboViewContext()
const { loadFollowUp, saveReminder, saveSpotlight } = useFollowUp()
const state = ref<PostFollowUp | null>(null)
const failed = ref(false)
const openedAt = ref(0)

const choices = computed(() => {
  const items: { label: MessageKey; at: number }[] = [
    { label: "followup.tomorrow", at: openedAt.value + DAY },
    { label: "followup.week", at: openedAt.value + 7 * DAY },
    { label: "followup.month", at: openedAt.value + 30 * DAY },
  ]
  // 끝나는 날을 정한 구매 정보는 끝나기 하루 전에도 알릴 수 있다.
  const ends = view.value.post.deal?.ends ?? 0
  if (ends - DAY > openedAt.value) items.push({ label: "followup.beforeEnd", at: ends - DAY })
  return items
})

const load = async () => {
  openedAt.value = Date.now()
  failed.value = false
  try {
    const response = await loadFollowUp(view.value.post.uid)
    if (response.success) state.value = response.result
    else failed.value = true
  } catch {
    failed.value = true
  }
}
const remind = async (at: number) => {
  try {
    const response = await saveReminder(view.value.post.uid, at)
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    if (state.value) state.value.remindAt = at
    toast.success(at ? t("followup.saved", { date: dateFull(at) }) : t("followup.removed"))
  } catch (e) {
    toast.error(apiErrorText(e, t))
  }
}
const spotlight = async (on: boolean) => {
  try {
    const response = await saveSpotlight(view.value.post.uid, on)
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    state.value = response.result
    toast.success(on ? t("followup.spotlightOn") : t("followup.spotlightRemoved"))
  } catch (e) {
    toast.error(apiErrorText(e, t))
  }
}
</script>
