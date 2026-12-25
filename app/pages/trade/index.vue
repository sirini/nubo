<template>
  <main class="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
    <h1 class="nubo-page-title">{{ t("trade.myTrades") }}</h1>
    <p class="mt-2 text-sm leading-6 text-muted-foreground">{{ t("trade.myTradesDesc") }}</p>
    <RestrictionNotice class="mt-5" :scopes="[SANCTION.TRADE]" />

    <p v-if="loading" class="py-16 text-center text-sm text-muted-foreground" role="status">{{ t("common.loading") }}</p>
    <template v-else>
      <section class="mt-8">
        <h2 class="nubo-section-title mb-3">{{ t("trade.contracts") }}</h2>
        <ul v-if="mine.contracts.length" class="space-y-5">
          <li v-for="contract in mine.contracts" :key="contract.uid">
            <p class="mb-2 flex flex-wrap items-center gap-2 text-sm">
              <span class="rounded bg-foreground/10 px-1.5 py-0.5 text-[11px] font-medium">{{ contract.sellerUid === auth.user.uid ? t("trade.sold") : t("trade.bought") }}</span>
              <NuxtLink v-if="contract.boardId && contract.title" :to="`/board/${contract.boardId}/${contract.postUid}`" class="font-medium hover:underline">{{ recoverChars(contract.title) }}</NuxtLink>
              <span v-else class="text-muted-foreground">{{ t("trade.listingGone") }}</span>
            </p>
            <TradeContractPanel :contract="contract" @changed="load" />
          </li>
        </ul>
        <p v-else class="rounded-xl border border-dashed border-border/80 py-10 text-center text-sm text-muted-foreground">{{ t("trade.noContracts") }}</p>
      </section>
      <section class="mt-10">
        <h2 class="nubo-section-title mb-3">{{ t("trade.watchList") }}</h2>
        <div v-if="mine.watching.length" class="divide-y divide-border/70 overflow-hidden rounded-xl border border-border/80 bg-card">
          <ItemPostCard v-for="post in mine.watching" :key="post.uid" :post="post" />
        </div>
        <p v-else class="rounded-xl border border-dashed border-border/80 py-10 text-center text-sm text-muted-foreground">{{ t("trade.noWatching") }}</p>
      </section>
    </template>
  </main>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import ItemPostCard from "~/components/item/ItemPostCard.vue"
import RestrictionNotice from "~/components/moderation/RestrictionNotice.vue"
import TradeContractPanel from "~/components/trade/TradeContractPanel.vue"
import { SANCTION } from "~/types/moderation"
import type { TradeMineResult } from "~/types/trade"

definePageMeta({ middleware: "auth" as never })

const { t } = useI18n()
const auth = useAuthStore()
const loading = ref(true)
const mine = ref<TradeMineResult>({ contracts: [], watching: [] })

const load = async () => {
  try {
    const response = await useTrade().loadMine()
    if (!response.success) {
      toast.error(apiErrorText(response.error, t))
      return
    }
    mine.value = {
      contracts: response.result.contracts ?? [],
      watching: response.result.watching ?? [],
    }
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    loading.value = false
  }
}
onMounted(load)
</script>
