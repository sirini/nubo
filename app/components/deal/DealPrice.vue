<template>
  <p class="flex flex-wrap items-baseline gap-x-2 tabular-nums">
    <span
      v-if="deal.discountRate > 0"
      class="font-semibold"
      :class="[large ? 'text-2xl sm:text-3xl' : 'text-base', deal.ended ? 'text-muted-foreground' : 'text-destructive']"
    >{{ deal.discountRate }}%</span>
    <span
      class="font-semibold"
      :class="[large ? 'text-2xl sm:text-3xl' : 'text-base', deal.ended ? 'text-muted-foreground line-through' : 'text-foreground']"
    >{{ formatMoney(deal.price, deal.currency, locale) }}</span>
    <del v-if="deal.originalPrice > deal.price" class="text-muted-foreground" :class="large ? 'text-base' : 'text-xs'">
      {{ formatMoney(deal.originalPrice, deal.currency, locale) }}
    </del>
  </p>
</template>

<script setup lang="ts">
import type { DealInfo } from "~/types/deal"
import { formatMoney } from "~/utils/trade"

defineProps<{ deal: DealInfo; large?: boolean }>()
const { locale } = useI18n()
</script>
