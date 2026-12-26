<template>
  <div class="space-y-6 p-4 sm:p-6">
    <section class="rounded-xl border border-border/80 bg-card p-5 text-sm">
      <h2 class="text-base font-semibold">{{ t("moderation.reportedContent") }}</h2>
      <dl class="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
        <dt class="text-muted-foreground">{{ t("moderation.target") }}</dt>
        <dd>
          {{ t(targetKeys[report.target?.type ?? 0]) }} ·
          <NuxtLink :to="`/user/${report.to.uid}`" class="underline underline-offset-2">{{ recoverChars(report.to.name) }}</NuxtLink>
          <NuxtLink
            v-if="report.target?.exists && report.target.postUid && report.target.boardId"
            :to="`/board/${report.target.boardId}/${report.target.postUid}`"
            class="ml-2 underline underline-offset-2"
          >{{ t("moderation.openOriginal") }}</NuxtLink>
          <NuxtLink v-else-if="report.target?.type === REPORT_TARGET.STICKER && report.target.exists" to="/admin/stickers" class="ml-2 underline underline-offset-2">{{ t("adminSticker.title") }}</NuxtLink>
          <NuxtLink v-else-if="report.target?.type === REPORT_TARGET.ITEM_REVIEW" :to="`/user/${report.to.uid}#item-shelf`" class="ml-2 underline underline-offset-2">{{ t("itemReview.shelfOf", { name: recoverChars(report.to.name) }) }}</NuxtLink>
          <span v-else-if="report.target && report.target.type !== REPORT_TARGET.USER" class="ml-2 text-muted-foreground">{{ t("moderation.originalGone") }}</span>
        </dd>
        <dt class="text-muted-foreground">{{ t("report.reasonLabel") }}</dt>
        <dd>{{ t(reportReasonKeys[report.reason ?? 0]) }}</dd>
        <dt class="text-muted-foreground">{{ t("moderation.reporter") }}</dt>
        <dd>{{ recoverChars(report.from.name) }} · {{ dateFull(report.date) }}</dd>
        <template v-if="report.targetCount !== undefined">
          <dt class="text-muted-foreground">{{ t("moderation.counts") }}</dt>
          <dd>{{ t("moderation.countsValue", { target: report.targetCount, user: report.userCount ?? 0 }) }}</dd>
        </template>
      </dl>
      <p v-if="report.request" class="mt-4 whitespace-pre-wrap break-words border-t border-border/70 pt-4">{{ recoverChars(report.request) }}</p>
      <div v-if="report.snapshot" class="mt-4 border-t border-border/70 pt-4">
        <h3 class="text-xs text-muted-foreground">{{ t("moderation.snapshot") }}</h3>
        <p class="mt-1.5 max-h-64 overflow-y-auto whitespace-pre-wrap break-words rounded-lg bg-surface p-3 leading-6">{{ summarizeHtml(report.snapshot, 5000) }}</p>
      </div>
    </section>

    <section v-if="history" class="rounded-xl border border-border/80 bg-card p-5 text-sm">
      <h2 class="text-base font-semibold">{{ t("moderation.restrictTitle") }}</h2>
      <p class="mt-1 text-muted-foreground">{{ t("moderation.restrictDesc") }}</p>
      <form class="mt-4 grid gap-4 sm:grid-cols-2" @submit.prevent="add">
        <fieldset class="space-y-2">
          <legend class="text-xs text-muted-foreground">{{ t("moderation.scopes") }}</legend>
          <div class="mt-2 flex flex-wrap gap-4">
            <label v-for="(label, scope) in sanctionScopeKeys" :key="scope" class="inline-flex cursor-pointer items-center gap-2">
              <Checkbox :model-value="scopes.includes(scope as SanctionScope)" @update:model-value="toggle(scope as SanctionScope)" /> {{ t(label) }}
            </label>
          </div>
        </fieldset>
        <div class="space-y-1.5">
          <Label class="text-xs text-muted-foreground">{{ t("moderation.period") }}</Label>
          <CommonVSelect v-model="days" class="w-full" :options="periods" />
        </div>
        <div class="space-y-1.5 sm:col-span-2">
          <Label for="sanction-reason" class="text-xs text-muted-foreground">{{ t("moderation.reason") }}</Label>
          <Input id="sanction-reason" v-model="reason" maxlength="300" :placeholder="t('moderation.reasonPlaceholder')" />
        </div>
        <div class="flex justify-end sm:col-span-2">
          <Button type="submit" variant="destructive" size="sm" :disabled="saving || !scopes.length || reason.trim().length < 2">{{ t("moderation.restrict") }}</Button>
        </div>
      </form>

      <h3 class="mt-6 text-sm font-semibold">{{ t("moderation.history") }}</h3>
      <ul v-if="history.sanctions.length" class="mt-2 divide-y divide-border/70">
        <li v-for="item in history.sanctions" :key="item.uid" class="flex flex-wrap items-start justify-between gap-3 py-3">
          <div class="min-w-0">
            <p>
              <span class="font-medium">{{ t(sanctionScopeKeys[item.scope]) }}</span>
              · {{ date(item.started) }} – {{ item.ends ? date(item.ends) : t("restriction.noEnd") }}
              <span class="text-muted-foreground">· {{ item.active ? t("moderation.active") : item.revoked ? t("moderation.revoked") : t("moderation.expired") }}</span>
            </p>
            <p class="mt-0.5 break-words text-muted-foreground">{{ recoverChars(item.reason) }} · {{ recoverChars(item.adminName) }}</p>
          </div>
          <Button v-if="item.active" size="sm" variant="outline" :disabled="saving" @click="revoke(item.uid)">{{ t("moderation.revoke") }}</Button>
        </li>
      </ul>
      <p v-else class="mt-2 text-muted-foreground">{{ t("moderation.noSanctions") }}</p>

      <h3 class="mt-6 text-sm font-semibold">{{ t("moderation.pastReports", { count: pastReports.length }) }}</h3>
      <ul class="mt-2 divide-y divide-border/70">
        <li v-for="item in pastReports" :key="item.uid" class="py-2.5">
          <p>{{ t(reportReasonKeys[item.reason ?? 0]) }} <span class="text-muted-foreground">· {{ date(item.date) }} · {{ item.solved ? t(resolutionKeys[item.resolution ?? 0]) : t("moderation.waiting") }}</span></p>
          <p v-if="item.request" class="line-clamp-2 text-muted-foreground">{{ recoverChars(item.request) }}</p>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import type { MessageKey } from "~/locales"
import type { AdminReportItem, AdminUserModeration } from "~/types/admin"
import { REPORT_TARGET, type SanctionScope } from "~/types/moderation"
import { reportReasonKeys, resolutionKeys, sanctionScopeKeys } from "~/utils/moderation"

const props = defineProps<{ report: AdminReportItem }>()
const { t } = useI18n()
const { addSanction, loadUserModeration, revokeSanction } = useModeration()
const targetKeys = ["moderation.target0", "moderation.target1", "moderation.target2", "moderation.target3", "moderation.target4", "moderation.target5"] as const satisfies readonly MessageKey[]
const history = ref<AdminUserModeration | null>(null)
const scopes = ref<SanctionScope[]>([])
const days = ref(7)
const reason = ref("")
const saving = ref(false)
const periods = computed(() => [
  ...[1, 3, 7, 30, 90, 365].map((value) => ({ label: t("moderation.days", { count: value }), value })),
  { label: t("restriction.noEnd"), value: 0 },
])
const pastReports = computed(() => history.value?.reports.filter((item) => item.uid !== props.report.uid) ?? [])

const load = async () => {
  try {
    const response = await loadUserModeration(props.report.to.uid)
    if (response.success) {
      history.value = {
        reports: response.result.reports ?? [],
        sanctions: response.result.sanctions ?? [],
      }
    }
  } catch {
    // 예전 GOAPI에는 이력 API가 없다. 기존 권한 설정만으로 처리할 수 있게 둔다.
    history.value = null
  }
}
onMounted(load)

const toggle = (scope: SanctionScope) => {
  scopes.value = scopes.value.includes(scope)
    ? scopes.value.filter((item) => item !== scope)
    : [...scopes.value, scope]
}
const run = async (request: () => Promise<{ success: boolean; error: string }>, done: string) => {
  saving.value = true
  try {
    const response = await request()
    if (!response.success) {
      toast.error(apiErrorText(response.error, t))
      return false
    }
    toast.success(done)
    await load()
    return true
  } catch (e) {
    toast.error(apiErrorText(e, t))
    return false
  } finally {
    saving.value = false
  }
}
const add = async () => {
  const saved = await run(
    () =>
      addSanction({
        userUid: props.report.to.uid,
        reportUid: props.report.uid,
        scopes: scopes.value,
        days: days.value,
        reason: reason.value.trim(),
      }),
    t("moderation.restricted"),
  )
  if (saved) {
    scopes.value = []
    reason.value = ""
  }
}
const revoke = (uid: number) => run(() => revokeSanction(uid), t("moderation.revokedToast"))
</script>
