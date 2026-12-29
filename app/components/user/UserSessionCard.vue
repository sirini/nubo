<template>
  <Card v-if="sessions.length">
    <CardHeader>
      <CardTitle class="flex items-center gap-2 text-base">
        <MonitorSmartphoneIcon class="size-4" />{{ t("session.title") }}
        <span class="text-sm font-normal text-muted-foreground tabular-nums">{{ sessions.length }}</span>
      </CardTitle>
      <CardDescription>{{ t("session.desc") }}</CardDescription>
    </CardHeader>
    <CardContent>
      <ul class="divide-y divide-border/70">
        <li v-for="item in sessions" :key="item.id || item.used" class="flex min-h-12 items-center gap-3 py-2 text-sm">
          <div class="min-w-0 flex-1">
            <p class="truncate font-medium">{{ nameOf(item) }}</p>
            <p class="nubo-meta">{{ t("session.used", { date: dateFull(item.used) }) }}</p>
          </div>
          <span v-if="item.current" class="shrink-0 text-xs text-primary">{{ t("session.current") }}</span>
          <Button
            v-else-if="item.id"
            type="button"
            variant="outline"
            size="sm"
            class="h-8 shrink-0 text-xs"
            :aria-label="t('session.removeAria', { device: nameOf(item) })"
            @click="remove(item)"
          >
            {{ t("session.remove") }}
          </Button>
        </li>
      </ul>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { MonitorSmartphoneIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import type { Resp } from "~/types/common"
import type { UserSession } from "~/types/session"

const { t } = useI18n()
const { reqDelete, reqGet } = useApi()
const sessions = ref<UserSession[]>([])
const nameOf = (item: UserSession) => item.device || t("session.unknown")

onMounted(async () => {
  try {
    const response = await reqGet<Resp<UserSession[]>>("/auth/user/sessions", {})
    if (response.success) sessions.value = response.result ?? []
  } catch {
    // 이 기능을 모르는 GOAPI라면 카드를 보여 주지 않는다.
  }
})
const remove = async (item: UserSession) => {
  try {
    const response = await reqDelete<Resp<null>>("/auth/user/session", { id: item.id })
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    sessions.value = sessions.value.filter((session) => session.id !== item.id)
    toast.success(t("session.removed", { device: nameOf(item) }))
  } catch (e) {
    toast.error(apiErrorText(e, t))
  }
}
</script>
