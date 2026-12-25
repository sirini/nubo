<template>
  <Card v-if="reminders.length">
    <CardHeader>
      <CardTitle class="flex items-center gap-2 text-base">
        <AlarmClockIcon class="size-4" />{{ t("followup.listTitle") }}
        <span class="text-sm font-normal text-muted-foreground tabular-nums">{{ reminders.length }}</span>
      </CardTitle>
      <CardDescription>{{ t("followup.listDesc") }}</CardDescription>
    </CardHeader>
    <CardContent>
      <ul class="divide-y divide-border/70">
        <li v-for="item in reminders" :key="item.postUid" class="flex items-center gap-3 py-2.5 text-sm">
          <NuxtLink :to="`/board/${item.boardId}/${item.postUid}`" class="min-w-0 flex-1 truncate font-medium hover:underline">{{ recoverChars(item.title) }}</NuxtLink>
          <time class="nubo-meta shrink-0">{{ dateFull(item.remindAt) }}</time>
          <button
            type="button"
            class="grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
            :aria-label="t('followup.removeAria', { title: recoverChars(item.title) })"
            @click="remove(item.postUid)"
          >
            <XIcon class="size-3.5" />
          </button>
        </li>
      </ul>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { AlarmClockIcon, XIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import type { PostReminder } from "~/types/followup"

const { t } = useI18n()
const { loadReminders, saveReminder } = useFollowUp()
const reminders = ref<PostReminder[]>([])

onMounted(async () => {
  try {
    const response = await loadReminders()
    if (response.success) reminders.value = response.result ?? []
  } catch {
    // 이 기능을 모르는 GOAPI라면 카드를 보여 주지 않는다.
  }
})
const remove = async (postUid: number) => {
  try {
    const response = await saveReminder(postUid, 0)
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    reminders.value = reminders.value.filter((item) => item.postUid !== postUid)
  } catch (e) {
    toast.error(apiErrorText(e, t))
  }
}
</script>
