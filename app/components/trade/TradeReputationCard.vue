<template>
  <section v-if="visible && shown" class="rounded-xl border border-border/80 bg-card p-5">
    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <h2 class="text-sm font-semibold text-foreground">{{ t("trade.reputationTitle") }}</h2>
      <p class="nubo-meta">{{ t("trade.completedCount", { count: shown.completed }) }}</p>
    </div>
    <TradeRatingSummary class="mt-3" :reputation="shown" />
    <ul v-if="shown.reviews?.length" class="mt-4 space-y-3 border-t border-border/70 pt-4">
      <li v-for="review in shown.reviews.slice(0, 5)" :key="review.uid"><TradeReviewItem :review="review" /></li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import type { TradeReputation } from "~/types/trade"
import TradeRatingSummary from "./TradeRatingSummary.vue"
import TradeReviewItem from "./TradeReviewItem.vue"

const props = defineProps<{ userUid: number }>()
const { t } = useI18n()
const shown = ref<TradeReputation | null>(null)
const visible = computed(() => (shown.value?.completed ?? 0) > 0)

watch(
  () => props.userUid,
  async (userUid) => {
    shown.value = null
    if (import.meta.server || userUid < 1) return
    try {
      const response = await useTrade().loadReputation(userUid)
      if (response.success && userUid === props.userUid) shown.value = response.result
    } catch {
      // 거래 평판은 보조 정보라 불러오지 못하면 조용히 숨긴다.
    }
  },
  { immediate: import.meta.client },
)
</script>
