<template>
  <NuxtLink
    :to="to"
    class="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
  >
    <div class="relative aspect-square overflow-hidden rounded-xl border border-border/70 bg-surface">
      <img v-if="cover" :src="cover" alt="" loading="lazy" class="size-full object-cover" :class="isClosed ? 'opacity-45' : ''" />
      <div v-else class="flex size-full items-center justify-center text-xs text-muted-foreground">{{ t("trade.noImage") }}</div>
      <span
        v-if="trade && trade.status !== TRADE_STATUS.AVAILABLE"
        class="absolute left-2.5 top-2.5 rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background"
      >{{ t(tradeStatusKeys[trade.status]) }}</span>
    </div>
    <h2 class="mt-3 line-clamp-2 break-keep text-sm leading-5 text-foreground group-hover:underline">
      <LockIcon v-if="post.status === STATUS.SECRET" class="mr-1 inline size-3.5 text-muted-foreground" />{{ recoverChars(post.title) }}
      <PostMarks only-new :post="post" class="align-middle" />
    </h2>
    <p class="mt-1 text-base font-semibold tabular-nums" :class="isClosed ? 'text-muted-foreground' : 'text-foreground'">
      {{ tradePriceText(trade, t, locale) }}
      <span v-if="trade?.priceType === TRADE_PRICE.NEGOTIABLE" class="text-xs font-normal text-muted-foreground">{{ t("trade.negotiableShort") }}</span>
    </p>
    <p class="nubo-meta mt-1 truncate">{{ facts }}</p>
  </NuxtLink>
</template>

<script setup lang="ts">
import { LockIcon } from "lucide-vue-next"
import PostMarks from "~/components/board/list/PostMarks.vue"
import { STATUS, type BoardListItem } from "~/types/board"
import { TRADE_PRICE, TRADE_STATUS, type TradeInfo } from "~/types/trade"
import { tradeConditionKeys, tradePriceText, tradeShippingKeys, tradeStatusKeys } from "~/utils/trade"

const props = defineProps<{ post: BoardListItem; trade?: TradeInfo; to: string }>()
const { t, locale } = useI18n()
const cover = computed(
  () => props.post.cover || props.post.content.match(/<img[^>]+src=["']([^"']+)/i)?.[1] || "",
)
const isClosed = computed(() => (props.trade?.status ?? 0) >= TRADE_STATUS.SOLD)
const facts = computed(() => {
  const parts = [date(props.post.submitted)]
  if (props.trade) {
    parts.unshift(t(tradeConditionKeys[props.trade.productCondition]))
    parts.push(recoverChars(props.trade.location) || t(tradeShippingKeys[props.trade.shippingType]))
  }
  return parts.join(" · ")
})
</script>
