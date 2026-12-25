<template>
  <div class="space-y-4">
    <div>
      <div class="flex items-baseline justify-between gap-3">
        <p class="font-semibold tabular-nums">Lv.{{ progress.level }}</p>
        <p class="text-xs text-muted-foreground tabular-nums">
          {{ progress.nextLevel > progress.level
            ? t("profile.pointNextLevel", { level: progress.nextLevel, remaining: progress.pointsToNextLevel.toLocaleString() })
            : t("profile.pointMaxLevel") }}
        </p>
      </div>
      <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-surface" aria-hidden="true">
        <div class="h-full rounded-full bg-primary transition-[width] motion-reduce:transition-none" :style="{ width: `${progress.progressPercent}%` }"></div>
      </div>
      <p v-if="nextPerk" class="mt-2 text-xs leading-5 text-muted-foreground">
        {{ perkText(nextPerk) }}
      </p>
    </div>

    <div class="rounded-lg border border-border/70 p-3">
      <div class="flex items-center justify-between gap-3">
        <p class="text-sm font-medium">{{ status.streak > 0 ? t("daily.streak", { days: status.streak }) : t("daily.attendance") }}</p>
        <Button v-if="!status.checkedIn" size="sm" :disabled="store.saving" @click="store.checkIn">
          <Spinner v-if="store.saving" />{{ status.checkinPoint > 0 ? t("daily.checkinPoint", { point: status.checkinPoint }) : t("daily.checkin") }}
        </Button>
        <span v-else class="flex items-center gap-1 text-xs font-medium text-primary"><CheckIcon class="size-3.5" />{{ t("daily.checkedIn") }}</span>
      </div>
      <ol class="mt-3 flex gap-1.5" aria-hidden="true">
        <li v-for="day in status.streakBonusDays" :key="day" class="h-1.5 flex-1 rounded-full" :class="day <= filledDays ? 'bg-primary' : 'bg-surface'"></li>
      </ol>
      <p class="mt-2 text-xs leading-5 text-muted-foreground">
        {{ status.streakBonusPoint > 0 ? t("daily.bonusHint", { days: status.streakBonusDays, point: status.streakBonusPoint }) : "" }}
        {{ t("daily.graceHint") }}
      </p>
    </div>

    <div v-if="missions.length">
      <p class="text-sm font-medium">{{ t("daily.missions") }}</p>
      <ul class="mt-2 space-y-2">
        <li v-for="mission in missions" :key="mission.key" class="flex items-center gap-2.5 text-sm">
          <CircleCheckIcon v-if="mission.done" class="size-4 shrink-0 text-primary" />
          <CircleIcon v-else class="size-4 shrink-0 text-muted-foreground/60" />
          <span class="min-w-0 flex-1" :class="mission.done ? 'text-muted-foreground' : ''">{{ t(missionKeys[mission.key]!) }}</span>
          <span class="shrink-0 text-xs text-muted-foreground tabular-nums">
            {{ mission.done ? `+${mission.point}pt` : `${mission.count}/${mission.target} · ${mission.point}pt` }}
          </span>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CheckIcon, CircleCheckIcon, CircleIcon } from "lucide-vue-next"
import type { MessageKey } from "~/locales"
import type { DailyStatus } from "~/types/reward"

const props = defineProps<{ status: DailyStatus }>()
const { t } = useI18n()
const store = useDailyStore()
const { perkText } = useLevelPerk()

const missionKeys: Record<string, MessageKey> = {
  comment: "daily.missionComment",
  reaction: "daily.missionReaction",
  post: "daily.missionPost",
}
const progress = computed(() => props.status.progress)
// 보상을 끈 사이트에서는 활동 목록을 보여 주지 않는다.
const missions = computed(() => props.status.missions.filter((item) => item.point > 0 && missionKeys[item.key]))
const nextPerk = computed(() => progress.value.perks?.find((perk) => perk.remaining > 0))
const filledDays = computed(() => {
  const { streak, streakBonusDays, checkedIn } = props.status
  if (streak < 1) return 0
  // 이레를 채운 날에는 가득 찬 모습을 보여 주고, 다음 날부터 새로 센다.
  return checkedIn ? ((streak - 1) % streakBonusDays) + 1 : streak % streakBonusDays
})
</script>
