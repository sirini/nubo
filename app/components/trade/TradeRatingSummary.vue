<template>
  <p v-if="total === 0" class="text-xs text-muted-foreground">{{ t("trade.noReviews") }}</p>
  <dl v-else class="flex flex-wrap gap-x-4 gap-y-1 text-xs">
    <div v-for="(label, index) in tradeRatingKeys" :key="label" class="flex gap-1.5">
      <dt class="text-muted-foreground">{{ t(label) }}</dt>
      <dd class="font-medium tabular-nums text-foreground">{{ reputation.ratings[index] }}</dd>
    </div>
  </dl>
</template>

<script setup lang="ts">
import type { TradeReputation } from "~/types/trade"
import { tradeRatingKeys } from "~/utils/trade"

const props = defineProps<{ reputation: TradeReputation }>()
const { t } = useI18n()
const total = computed(() => props.reputation.ratings.reduce((sum, count) => sum + count, 0))
</script>
