<template>
  <section
    v-if="summary"
    class="rounded-xl border border-border/80 bg-card p-5"
    :aria-label="t('profile.pointSectionTitle')"
  >
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p class="nubo-kicker">{{ t("profile.pointSectionTitle") }}</p>
        <div class="mt-1 flex items-baseline gap-2.5">
          <span class="text-xl font-semibold tracking-[-0.02em] text-foreground tabular-nums">
            Lv.{{ summary.level }}
          </span>
          <span class="text-sm font-medium text-muted-foreground tabular-nums">
            {{ summary.point.toLocaleString() }}pt
          </span>
        </div>
      </div>

      <span class="text-xs text-muted-foreground tabular-nums">
        {{
          summary.nextLevel > summary.level
            ? t("profile.pointNextLevel", {
                level: summary.nextLevel,
                remaining: summary.pointsToNextLevel.toLocaleString(),
              })
            : t("profile.pointMaxLevel")
        }}
      </span>
    </div>

    <div class="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface">
      <div
        class="h-full rounded-full bg-primary transition-all duration-300"
        :style="{ width: `${Math.min(100, Math.max(4, summary.progressPercent))}%` }"
      ></div>
    </div>

    <p v-if="summary.experience !== undefined" class="mt-2 text-xs leading-5 text-muted-foreground tabular-nums">
      {{ t("profile.pointExperience", { point: summary.experience.toLocaleString() }) }}
    </p>

    <div v-if="summary.perks?.length" class="mt-5 space-y-2">
      <p class="text-xs font-medium text-muted-foreground">{{ t("daily.perkTitle") }}</p>
      <ul class="space-y-1.5 text-sm">
        <li v-for="perk in summary.perks" :key="`${perk.key}-${perk.boardId}`" class="flex items-center gap-2">
          <LockOpenIcon v-if="summary.level >= perk.level" class="size-3.5 shrink-0 text-primary" />
          <LockIcon v-else class="size-3.5 shrink-0 text-muted-foreground" />
          <span class="min-w-0 flex-1" :class="summary.level >= perk.level ? '' : 'text-muted-foreground'">Lv.{{ perk.level }} · {{ perkName(perk) }}</span>
          <span class="shrink-0 text-xs text-muted-foreground tabular-nums">
            {{ summary.level >= perk.level ? t("daily.perkOpen") : t("daily.perkRemaining", { remaining: perk.remaining.toLocaleString() }) }}
          </span>
        </li>
      </ul>
    </div>

    <div v-if="summary.history.length > 0" class="mt-5 space-y-2">
      <p class="text-xs font-medium text-muted-foreground">{{ t("profile.pointRecentHistory") }}</p>
      <ul class="divide-y divide-border/60 rounded-lg border border-border/70 bg-surface/40">
        <li
          v-for="item in summary.history.slice(0, 8)"
          :key="item.uid"
          class="flex items-center justify-between gap-3 px-3 py-2 text-xs"
        >
          <div class="flex min-w-0 items-center gap-2">
            <span class="font-medium text-foreground">{{ actionLabel(item.action) }}</span>
            <NuxtLink
              v-if="item.boardId"
              :to="`/board/${item.boardId}/page/1`"
              class="truncate text-[11px] text-muted-foreground hover:text-foreground"
            >
              · {{ item.boardName || item.boardId }}
            </NuxtLink>
          </div>
          <span
            class="shrink-0 font-mono font-semibold tabular-nums"
            :class="item.point >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'"
          >
            {{ item.point >= 0 ? `+${item.point}` : item.point }}pt
          </span>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import { LockIcon, LockOpenIcon } from "lucide-vue-next"
import type { UserPointSummary } from "~/types/reward"

const { t } = useI18n()
const { getMyPointSummary } = useReward()
const { perkName } = useLevelPerk()
const summary = ref<UserPointSummary | null>(null)

const actionLabel = (action: string) => {
  switch (action) {
    case "write":
      return t("profile.pointActionWrite")
    case "comment":
      return t("profile.pointActionComment")
    case "reaction":
      return t("profile.pointActionReaction")
    case "ai_assist":
      return t("profile.pointActionAiAssist")
    case "helpful":
      return t("profile.pointActionHelpful")
    case "checkin":
      return t("profile.pointActionCheckin")
    case "streak":
      return t("profile.pointActionStreak")
    case "mission":
      return t("profile.pointActionMission")
    case "deal_popular":
      return t("profile.pointActionDealPopular")
    case "deal_report":
      return t("profile.pointActionDealReport")
    case "sticker":
      return t("profile.pointActionSticker")
    case "sticker_sale":
      return t("profile.pointActionStickerSale")
    case "download":
      return t("profile.pointActionDownload")
    default:
      return t("profile.pointActionView")
  }
}

onMounted(async () => {
  const resp = await getMyPointSummary(15)
  if (resp.success) {
    summary.value = resp.result
  }
})
</script>
