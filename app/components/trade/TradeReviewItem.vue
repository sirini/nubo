<template>
  <div class="text-sm leading-6">
    <p>
      <span class="font-medium text-foreground">{{ t(tradeRatingKeys[review.rating - 1] ?? "trade.rating2") }}</span>
      <span class="nubo-meta">
        · {{ recoverChars(review.writer.name) }} <UserMemo :user="review.writer" />
        ({{ review.fromSeller ? t("trade.asSeller") : t("trade.asBuyer") }}) · {{ date(review.created) }}
      </span>
    </p>
    <p v-if="review.content" class="whitespace-pre-line text-muted-foreground">{{ recoverChars(review.content) }}</p>
  </div>
</template>

<script setup lang="ts">
import type { TradeReview } from "~/types/trade"
import { tradeRatingKeys } from "~/utils/trade"

defineProps<{ review: TradeReview }>()
const { t } = useI18n()
</script>
