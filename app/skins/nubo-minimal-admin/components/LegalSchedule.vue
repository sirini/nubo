<template>
  <Card v-if="settings">
    <CardHeader class="border-b">
      <CardTitle class="text-base">약관과 방침 시행일</CardTitle>
      <CardDescription>
        시행일을 정하면 그날까지, 그리고 시행 뒤 30일 동안 모든 화면에 작은 안내가 뜹니다. 정하기 전에는 관리자만 새 문서를 볼 수 있습니다.
      </CardDescription>
    </CardHeader>
    <CardContent class="space-y-5 pt-6">
      <div v-for="item in documents" :key="item.kind" class="space-y-2 text-sm leading-6">
        <p class="font-medium">{{ item.name }}</p>
        <p class="text-muted-foreground">
          지금은 {{ item.state.current.version }} 문서를 시행하고 있습니다.
        </p>
        <template v-if="item.next">
          <p>
            <NuxtLink :to="`/${item.kind}?version=${item.next.version}`" target="_blank" class="underline underline-offset-4">{{ item.next.version }} 문서 읽어 보기</NuxtLink>
            <span v-if="item.next.effective">, {{ item.next.effective }}부터 시행합니다</span>
          </p>
          <div class="flex flex-wrap items-center gap-2">
            <Input v-model="dates[item.kind]" type="date" class="w-44" :min="today" :aria-label="`${item.name} 시행일`" />
            <Button size="sm" :disabled="busy || !dates[item.kind]" @click="schedule(item.kind, item.next.version, dates[item.kind])">
              {{ item.next.effective ? "시행일 바꾸기" : "시행일 정하기" }}
            </Button>
            <Button v-if="item.next.effective" size="sm" variant="outline" :disabled="busy" @click="schedule(item.kind, item.next.version, '')">시행 취소</Button>
          </div>
          <p v-if="tooSoon(item.kind, item.next.change)" class="text-xs leading-5 text-destructive">
            약관에는 {{ item.next.change === "major" ? "중요한 변경을 30일 전에" : "변경을 7일 전에" }} 알린다고 적혀 있습니다. 날짜를 조금 더 뒤로 잡아 주세요.
          </p>
        </template>
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import type { AdminNoticeSettings } from "~/types/consent"
import { kstDate, type LegalChange, type LegalKind, resolveLegal } from "~/utils/legalVersions"

const { loadNoticeSettings, saveLegalSchedule } = useAdmin()
const { t } = useI18n()
const settings = ref<AdminNoticeSettings | null>(null)
const dates = reactive<Record<LegalKind, string>>({ terms: "", privacy: "" })
const busy = ref(false)
const today = kstDate()

const documents = computed(() =>
  (["terms", "privacy"] as const).map((kind) => {
    const state = resolveLegal(kind, { installed: settings.value?.installed ?? "", schedule: settings.value?.schedule ?? {} })
    return { kind, name: t(`legal.${kind}`), state, next: state.upcoming ?? state.draft }
  }),
)
const tooSoon = (kind: LegalKind, change: LegalChange) =>
  !!dates[kind] && Date.parse(dates[kind]) - Date.parse(today) < (change === "major" ? 30 : 7) * 24 * 60 * 60 * 1000

const apply = (value: AdminNoticeSettings) => {
  settings.value = value
  for (const item of documents.value) dates[item.kind] = item.next?.effective ?? ""
}
const schedule = async (kind: LegalKind, version: string, effective: string) => {
  busy.value = true
  const response = await saveLegalSchedule({ kind, version, effective }).catch(() => null)
  busy.value = false
  if (!response?.success) return void toast.error("저장하지 못했습니다. 날짜를 확인해 주세요.")
  apply(response.result)
  toast.success(effective ? `${effective}부터 시행합니다` : "시행을 취소했습니다")
}

onMounted(async () => {
  const response = await loadNoticeSettings().catch(() => null)
  if (response?.success) apply(response.result)
})
</script>
