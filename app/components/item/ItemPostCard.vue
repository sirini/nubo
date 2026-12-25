<template>
  <NuxtLink
    :to="`/board/${post.id}/${post.uid}`"
    class="group flex gap-3 p-4 transition-colors hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
  >
    <img v-if="cover" :src="cover" alt="" loading="lazy" referrerpolicy="no-referrer" class="size-16 shrink-0 rounded-md border border-border/70 bg-surface object-cover" />
    <span class="min-w-0 flex-1 space-y-1">
      <span class="line-clamp-2 break-keep text-sm font-medium leading-6 text-foreground group-hover:underline">{{ recoverChars(post.title) }}</span>
      <DealPrice v-if="post.deal" :deal="post.deal" />
      <span v-else-if="post.trade" class="block text-sm font-semibold tabular-nums">
        {{ tradePriceText(post.trade, t, locale) }}
        <span class="ml-1 text-xs font-normal text-muted-foreground">{{ t(tradeStatusKeys[post.trade.status]) }} · {{ t(tradeConditionKeys[post.trade.productCondition]) }}</span>
      </span>
      <span class="nubo-meta block">
        <template v-if="post.deal?.ended">{{ t("deal.ended") }} · </template>
        {{ recoverChars(post.writer.name) }} <UserMemo :user="post.writer" /> · {{ date(post.submitted) }} · {{ t("board.comments") }} {{ num(post.comment) }}
      </span>
    </span>
  </NuxtLink>
</template>

<script setup lang="ts">
import DealPrice from "~/components/deal/DealPrice.vue"
import type { HomePostItem } from "~/types/home"
import { tradeConditionKeys, tradePriceText, tradeStatusKeys } from "~/utils/trade"

const props = defineProps<{ post: HomePostItem }>()
const { t, locale } = useI18n()
const cover = computed(() => props.post.cover || props.post.deal?.previewImage || "")
</script>
