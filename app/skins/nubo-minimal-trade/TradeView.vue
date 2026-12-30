<template>
  <BoardViewShell>
    <div class="grid gap-6 lg:grid-cols-2 lg:gap-8">
      <TradeGallery v-if="view.images.length" />
      <div class="space-y-5" :class="view.images.length ? '' : 'lg:col-span-2'">
        <header>
          <div class="flex flex-wrap items-center gap-2 text-xs">
            <Badge :variant="trade.current.status === TRADE_STATUS.AVAILABLE ? 'default' : 'secondary'">
              {{ t(tradeStatusKeys[trade.current.status]) }}
            </Badge>
            <span v-if="config.useCategory && view.post.category.name" class="text-muted-foreground">{{ recoverChars(view.post.category.name) }}</span>
          </div>
          <h1 class="mt-3 break-keep text-xl font-semibold leading-snug tracking-[-0.02em] sm:text-2xl">{{ recoverChars(view.post.title) }}</h1>
          <p class="mt-2 text-2xl font-semibold tabular-nums sm:text-3xl">
            {{ tradePriceText(trade.current, t, locale) }}
            <span v-if="trade.current.priceType === TRADE_PRICE.NEGOTIABLE" class="text-sm font-normal text-muted-foreground">{{ t("trade.negotiable") }}</span>
          </p>
          <p class="nubo-meta mt-2">{{ dateFull(view.post.submitted) }}<PostEdited :submitted="view.post.submitted" :modified="view.post.modified" /> · {{ t("board.views") }} {{ num(view.post.hit) }}</p>
        </header>

        <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-y border-border/70 py-4 text-sm">
          <template v-for="fact in facts" :key="fact.label">
            <dt class="text-muted-foreground">{{ fact.label }}</dt>
            <dd class="text-foreground">{{ fact.value }}</dd>
          </template>
        </dl>

        <div class="flex items-start gap-3">
          <Avatar class="size-10 border border-border/70">
            <AvatarImage :src="view.post.writer.profile" alt="" />
            <AvatarFallback>{{ recoverChars(view.post.writer.name).charAt(0) }}</AvatarFallback>
          </Avatar>
          <div class="min-w-0 space-y-1">
            <p class="flex items-center gap-1.5 text-sm">
              <NuxtLink :to="`/user/${view.post.writer.uid}`" class="truncate font-medium hover:underline">{{ recoverChars(view.post.writer.name) }}</NuxtLink>
              <UserMemo editable :user="view.post.writer" />
              <UserInlineBadges v-if="view.post.writer.badges?.length" :badges="view.post.writer.badges" />
            </p>
            <template v-if="trade.seller">
              <p class="text-xs text-muted-foreground">{{ t("trade.completedCount", { count: trade.seller.completed }) }}</p>
              <TradeRatingSummary v-if="trade.seller.completed > 0" :reputation="trade.seller" />
            </template>
          </div>
        </div>

        <TradeContractPanel v-if="trade.contract" :contract="trade.contract" @changed="refresh" />
        <TradeSellerTools
          v-if="isWriter || isAdmin"
          :board-uid="config.uid"
          :post-uid="view.post.uid"
          :is-owner="isWriter"
          @changed="refresh"
        />
        <TradeBuyerActions v-if="!isWriter" :config="config" :post="view.post" />
        <TradeSafetyNotice />
      </div>
    </div>
  </BoardViewShell>
</template>

<script setup lang="ts">
import BoardViewShell from "~/components/board/view/BoardViewShell.vue"
import PostEdited from "~/components/board/view/PostEdited.vue"
import TradeBuyerActions from "~/components/trade/TradeBuyerActions.vue"
import TradeContractPanel from "~/components/trade/TradeContractPanel.vue"
import TradeRatingSummary from "~/components/trade/TradeRatingSummary.vue"
import TradeSafetyNotice from "~/components/trade/TradeSafetyNotice.vue"
import TradeSellerTools from "~/components/trade/TradeSellerTools.vue"
import { useNuboViewContext } from "~/providers/contexts/view"
import { TRADE_PRICE, TRADE_STATUS } from "~/types/trade"
import { tradeConditionKeys, tradePriceText, tradeShippingKeys, tradeStatusKeys } from "~/utils/trade"
import TradeGallery from "./components/TradeGallery.vue"

const { t, locale } = useI18n()
const { config, isAdmin, isWriter, view } = useNuboViewContext()
const trade = useTradeStore()
const facts = computed(() => {
  const { brand, location, productCondition, shippingType } = trade.current
  return [
    { label: t("trade.condition"), value: t(tradeConditionKeys[productCondition]) },
    { label: t("trade.brand"), value: recoverChars(brand) },
    { label: t("trade.shipping"), value: t(tradeShippingKeys[shippingType]) },
    { label: t("trade.location"), value: recoverChars(location) },
  ].filter((fact) => fact.value)
})
const refresh = () => trade.refresh(config.value.id, view.value.post.uid)
</script>
