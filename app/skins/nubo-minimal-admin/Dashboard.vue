<template>
  <div class="space-y-6 p-5 sm:p-6">
    <div
      v-if="compatibilityMessages.length"
      class="rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm"
      role="alert"
    >
      <div class="flex gap-3">
        <TriangleAlertIcon class="mt-0.5 size-4 shrink-0 text-warning" />
        <div class="min-w-0 space-y-1.5">
          <p class="font-semibold text-foreground">{{ t("admin.versionAlertTitle") }}</p>
          <ul class="list-disc space-y-1 pl-4 text-xs text-muted-foreground">
            <li v-for="message in compatibilityMessages" :key="message">{{ message }}</li>
          </ul>
          <p class="text-xs text-muted-foreground">
            {{ t("admin.versionAlertHint") }}
          </p>
        </div>
      </div>
    </div>

    <div
      v-if="mailStatusLoaded && !mailStatus.configured"
      class="flex flex-col gap-3 rounded-xl border border-border/80 bg-surface/70 p-4 sm:flex-row sm:items-center sm:justify-between"
      role="status"
    >
      <div class="flex gap-3">
        <MailWarningIcon class="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <div>
          <p class="text-sm font-medium text-foreground">{{ t("admin.resendSetupTitle") }}</p>
          <p class="mt-0.5 text-xs text-muted-foreground">
            {{ t("admin.resendSetupDesc") }}
          </p>
        </div>
      </div>
      <Button variant="outline" size="sm" class="h-8 shrink-0 gap-1.5 text-xs" as-child>
        <a href="https://resend.com/signup" target="_blank" rel="noopener noreferrer">
          {{ t("admin.resendSetupAction") }} <ExternalLinkIcon class="size-3.5" />
        </a>
      </Button>
    </div>

    <div
      v-else-if="mailStatusLoaded && !isMailDomainReady"
      class="flex flex-col gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4 sm:flex-row sm:items-center sm:justify-between"
      role="status"
    >
      <div class="flex gap-3">
        <MailWarningIcon class="mt-0.5 size-4 shrink-0 text-warning" />
        <div>
          <p class="text-sm font-medium text-foreground">{{ t("admin.resendDomainTitle") }}</p>
          <p class="mt-0.5 text-xs text-muted-foreground">
            {{ t("admin.resendDomainDesc", { from: mailStatus.from, status: mailStatus.domainStatus }) }}
          </p>
        </div>
      </div>
      <Button variant="outline" size="sm" class="h-8 shrink-0 gap-1.5 text-xs" as-child>
        <a href="https://resend.com/domains" target="_blank" rel="noopener noreferrer">
          {{ t("admin.resendDomainAction") }} <ExternalLinkIcon class="size-3.5" />
        </a>
      </Button>
    </div>

    <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div class="rounded-xl border border-border/80 bg-card p-4">
        <p class="nubo-kicker">{{ t("admin.statPosts") }}</p>
        <p class="mt-2 font-mono text-2xl font-semibold tabular-nums text-foreground">
          {{ num(statPost.total) }}
        </p>
        <p class="nubo-meta mt-1">{{ t("admin.todayPlus", { count: num(statPost.history[0]?.visit || 0) }) }}</p>
      </div>

      <div class="rounded-xl border border-border/80 bg-card p-4">
        <p class="nubo-kicker">{{ t("admin.statComments") }}</p>
        <p class="mt-2 font-mono text-2xl font-semibold tabular-nums text-foreground">
          {{ num(statReply.total) }}
        </p>
        <p class="nubo-meta mt-1">{{ t("admin.todayPlus", { count: num(statReply.history[0]?.visit || 0) }) }}</p>
      </div>

      <div class="rounded-xl border border-border/80 bg-card p-4">
        <p class="nubo-kicker">{{ t("admin.statMembers") }}</p>
        <p class="mt-2 font-mono text-2xl font-semibold tabular-nums text-foreground">
          {{ num(statUser.total) }}
        </p>
        <p class="nubo-meta mt-1">{{ t("admin.todayPlus", { count: num(statUser.history[0]?.visit || 0) }) }}</p>
      </div>

      <div class="rounded-xl border border-border/80 bg-card p-4">
        <p class="nubo-kicker">{{ t("admin.statVisits") }}</p>
        <p class="mt-2 font-mono text-2xl font-semibold tabular-nums text-foreground">
          {{ num(statVisit.total) }}
        </p>
        <p class="nubo-meta mt-1">{{ t("admin.todayCount", { count: num(statVisit.history[0]?.visit || 0) }) }}</p>
      </div>
    </div>

    <div class="grid gap-3 sm:grid-cols-3">
      <div class="rounded-xl border border-border/80 bg-surface/50 px-4 py-3.5">
        <p class="nubo-kicker">{{ t("admin.statImages") }}</p>
        <p class="mt-1 font-mono text-lg font-semibold tabular-nums text-foreground">
          {{ num(statImage.total) }}
        </p>
      </div>
      <div class="rounded-xl border border-border/80 bg-surface/50 px-4 py-3.5">
        <p class="nubo-kicker">{{ t("admin.statFiles") }}</p>
        <p class="mt-1 font-mono text-lg font-semibold tabular-nums text-foreground">
          {{ num(statFile.total) }}
        </p>
      </div>
      <div class="rounded-xl border border-border/80 bg-surface/50 px-4 py-3.5">
        <p class="nubo-kicker">{{ t("admin.statStorage") }}</p>
        <p class="mt-1 font-mono text-lg font-semibold tabular-nums text-foreground">
          {{ formatBytes(statUploadUsage) }}
        </p>
      </div>
    </div>

    <section
      v-if="latestReports.length"
      class="overflow-hidden rounded-xl border border-border/80 bg-card"
    >
      <header class="flex items-center justify-between border-b border-border/70 px-5 py-3.5">
        <h2 class="text-sm font-semibold text-foreground">{{ t("admin.pendingReports") }}</h2>
        <NuxtLink
          to="/admin/report"
          class="text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          {{ t("admin.viewAllArrow") }}
        </NuxtLink>
      </header>
      <div class="divide-y divide-border/60">
        <NuxtLink
          v-for="report in latestReports"
          :key="report.uid"
          to="/admin/report"
          class="flex items-center justify-between gap-4 px-5 py-3 text-sm transition-colors hover:bg-accent/40"
        >
          <span class="truncate text-foreground">{{ recoverChars(report.request) }}</span>
          <span class="nubo-meta shrink-0">{{ date(report.date) }}</span>
        </NuxtLink>
      </div>
    </section>

    <div class="grid gap-6 lg:grid-cols-2">
      <section class="overflow-hidden rounded-xl border border-border/80 bg-card">
        <header class="flex items-center justify-between border-b border-border/70 px-5 py-3.5">
          <h2 class="text-sm font-semibold text-foreground">{{ t("admin.recentPosts") }}</h2>
          <span class="nubo-meta">{{ t("admin.countUnit", { count: latestPosts.length }) }}</span>
        </header>

        <div v-if="latestPosts.length" class="divide-y divide-border/60">
          <NuxtLink
            v-for="post in latestPosts"
            :key="`${post.id}-${post.uid}`"
            :to="`/board/${post.id}/${post.uid}`"
            class="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-accent/40"
          >
            <div class="min-w-0">
              <p class="truncate text-sm font-medium text-foreground">
                {{ recoverChars(post.title) }}
              </p>
              <p class="nubo-meta mt-0.5 truncate">
                {{ recoverChars(post.writer.name) }} · {{ date(post.date) }} · {{ t("board.views") }}
                {{ num(post.hit) }}
              </p>
            </div>
            <ArrowUpRightIcon class="size-3.5 shrink-0 text-muted-foreground/60" />
          </NuxtLink>
        </div>
        <p v-else class="px-5 py-10 text-center text-xs text-muted-foreground">
          {{ t("admin.noRecentPosts") }}
        </p>
      </section>

      <section class="overflow-hidden rounded-xl border border-border/80 bg-card">
        <header class="flex items-center justify-between border-b border-border/70 px-5 py-3.5">
          <h2 class="text-sm font-semibold text-foreground">{{ t("admin.recentComments") }}</h2>
          <span class="nubo-meta">{{ t("admin.countUnit", { count: latestComments.length }) }}</span>
        </header>

        <div v-if="latestComments.length" class="divide-y divide-border/60">
          <NuxtLink
            v-for="comment in latestComments"
            :key="comment.uid"
            :to="`/board/${comment.id}/${comment.postUid}#comments`"
            class="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-accent/40"
          >
            <div class="min-w-0">
              <p class="truncate text-sm text-foreground">
                {{ commentSummary(comment.content, { sticker: t("comment.summarySticker"), photo: t("comment.summaryPhoto"), removed: t("comment.removed") }) }}
              </p>
              <p class="nubo-meta mt-0.5 truncate">
                {{ recoverChars(comment.writer.name) }} · {{ date(comment.date) }}
              </p>
            </div>
            <ArrowUpRightIcon class="size-3.5 shrink-0 text-muted-foreground/60" />
          </NuxtLink>
        </div>
        <p v-else class="px-5 py-10 text-center text-xs text-muted-foreground">
          {{ t("admin.noRecentComments") }}
        </p>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ArrowUpRightIcon,
  ExternalLinkIcon,
  MailWarningIcon,
  TriangleAlertIcon,
} from "lucide-vue-next"
import { useNuboAdminContext } from "~/providers/contexts/admin"
import type { AdminMailStatus } from "~/types/admin"
import type { RuntimeVersionStatus } from "~/types/system"
import { versionCompatibilityMessages } from "~/utils/runtimeVersion"

defineOptions({ name: "NuboMinimalDashboard" })

const { t } = useI18n()

const {
  latestComments,
  latestPosts,
  latestReports,
  loadInitCommentList,
  loadInitDashboard,
  loadInitPostList,
  loadInitReportList,
  statFile,
  statImage,
  statPost,
  statReply,
  statUploadUsage,
  statUser,
  statVisit,
} = useNuboAdminContext()

const { loadMailStatus } = useAdmin()
const mailStatusLoaded = ref(false)
const mailStatus = ref<AdminMailStatus>({
  configured: false,
  provider: "resend",
  from: "",
  replyTo: "",
  domainStatus: "not_configured",
  freeDaily: 100,
  freeMonthly: 3000,
  freeMarketingContacts: 1000,
})
const runtimeVersion = ref<RuntimeVersionStatus | null>(null)
const compatibilityMessages = computed(() =>
  versionCompatibilityMessages(runtimeVersion.value?.issues ?? []),
)
const isMailDomainReady = computed(() =>
  ["verified", "unknown"].includes(mailStatus.value.domainStatus),
)

const formatBytes = (bytes: number) => {
  if (!bytes || bytes <= 0) return "0 B"
  const units = ["B", "KB", "MB", "GB", "TB"]
  const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)))
  return `${(bytes / 1024 ** idx).toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`
}

onMounted(async () => {
  const [, , , statusResponse, versionResponse] = await Promise.all([
    loadInitReportList(false, 5),
    loadInitCommentList(8),
    loadInitPostList(8),
    loadMailStatus().catch(() => null),
    $fetch<RuntimeVersionStatus>("/version").catch(() => null),
  ])
  runtimeVersion.value = versionResponse
  if (statusResponse?.success && statusResponse.result) {
    mailStatus.value = statusResponse.result
    mailStatusLoaded.value = true
  }
  if (statVisit.value.history.length < 1) {
    await loadInitDashboard(90, 8)
  }
})
</script>
