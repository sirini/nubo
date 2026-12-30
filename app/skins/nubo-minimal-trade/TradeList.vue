<template>
  <section class="mx-auto px-4 py-8 sm:px-6 sm:py-12">
    <div class="mx-auto" :style="`max-width: ${Math.max(config.width, 960)}px`">
      <BoardListHeader :write-label="t('trade.sell')">
        <Button v-if="isLoggedIn" variant="outline" size="sm" class="h-8" as-child>
          <NuxtLink to="/trade">{{ t("trade.myTrades") }}</NuxtLink>
        </Button>
      </BoardListHeader>
      <BoardListChoices class="mb-3" />
      <TradeFilterBar />
      <BoardListNotices />

      <ul v-if="posts.length" class="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 lg:grid-cols-4">
        <li v-for="post in posts" :key="post.uid">
          <TradeCard :post="post" :trade="trade.items[post.uid]" :to="postUrl(post.uid)" />
        </li>
      </ul>
      <div v-else class="rounded-xl border border-dashed border-border/80 py-16 text-center text-sm text-muted-foreground">
        <p>{{ hasFilter ? t("trade.emptyFiltered") : t("trade.empty") }}</p>
        <Button v-if="hasFilter" variant="link" size="sm" as-child>
          <NuxtLink :to="`/board/${config.id}/page/1`">{{ t("trade.clearFilter") }}</NuxtLink>
        </Button>
      </div>

      <BoardListFooter class="mt-8" />
    </div>
  </section>
</template>

<script setup lang="ts">
import BoardListChoices from "~/components/board/list/BoardListChoices.vue"
import BoardListFooter from "~/components/board/list/BoardListFooter.vue"
import BoardListHeader from "~/components/board/list/BoardListHeader.vue"
import BoardListNotices from "~/components/board/list/BoardListNotices.vue"
import { useNuboListContext } from "~/providers/contexts/list"
import TradeCard from "./components/TradeCard.vue"
import TradeFilterBar from "./components/TradeFilterBar.vue"

const { t } = useI18n()
const trade = useTradeStore()
const { choice, config, isLoggedIn, posts, postUrl } = useNuboListContext()
const hasFilter = computed(() => choice.value.category > 0 || Object.keys(trade.filterQuery).length > 0)
</script>
