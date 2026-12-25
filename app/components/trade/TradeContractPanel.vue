<template>
  <div class="rounded-xl border border-border/80 bg-surface/60 p-4 text-sm leading-6">
    <template v-if="contract.status === TRADE_CONTRACT.REQUESTED">
      <p class="font-medium text-foreground">
        {{ isBuyer ? t("trade.confirmAsk", { name: partnerName }) : t("trade.waiting", { name: partnerName }) }}
      </p>
      <p class="mt-1 text-muted-foreground">
        {{ isBuyer ? t("trade.confirmHint") : t("trade.waitingHint") }}
      </p>
      <div class="mt-3 flex flex-wrap gap-2">
        <Button v-if="isBuyer" size="sm" :disabled="trade.isBusy" @click="reply(true)">
          {{ t("trade.confirmAction") }}
        </Button>
        <Button size="sm" variant="outline" :disabled="trade.isBusy" @click="reply(false)">
          {{ isBuyer ? t("trade.declineAction") : t("trade.cancelRequest") }}
        </Button>
      </div>
    </template>

    <template v-else>
      <p class="font-medium text-foreground">
        {{ t("trade.confirmedWith", { name: partnerName, date: date(contract.confirmed) }) }}
      </p>

      <form v-if="contract.canReview" class="mt-3 space-y-3" @submit.prevent="submitReview">
        <fieldset>
          <legend class="text-xs text-muted-foreground">{{ t("trade.reviewAsk") }}</legend>
          <div class="mt-2 flex flex-wrap gap-2">
            <label
              v-for="value in ratings"
              :key="value"
              class="cursor-pointer rounded-md border px-3 py-1.5 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring"
              :class="rating === value ? 'border-foreground/40 bg-accent font-medium' : 'border-border/80 bg-background'"
            >
              <input v-model="rating" type="radio" class="sr-only" :name="`trade-rating-${contract.uid}`" :value="value" />
              {{ t(tradeRatingKeys[value - 1] ?? "trade.rating2") }}
            </label>
          </div>
        </fieldset>
        <Textarea
          v-model="content"
          maxlength="300"
          class="min-h-20 resize-none bg-background"
          :aria-label="t('trade.reviewPlaceholder')"
          :placeholder="t('trade.reviewPlaceholder')"
        />
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="text-xs text-muted-foreground">
            {{ t("trade.reviewReveal", { date: date(contract.reviewDeadline) }) }}
          </p>
          <Button size="sm" type="submit" :disabled="trade.isBusy">{{ t("trade.reviewSubmit") }}</Button>
        </div>
      </form>

      <div v-if="contract.myReview || contract.partnerReview" class="mt-3 space-y-3 border-t border-border/70 pt-3">
        <TradeReviewItem v-if="contract.partnerReview" :review="contract.partnerReview" />
        <p v-else-if="contract.myReview" class="text-xs text-muted-foreground">
          {{ t("trade.reviewPending", { date: date(contract.reviewDeadline) }) }}
        </p>
        <TradeReviewItem v-if="contract.myReview" :review="contract.myReview" />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { TRADE_CONTRACT, type TradeContract, type TradeRating } from "~/types/trade"
import { tradeRatingKeys } from "~/utils/trade"
import TradeReviewItem from "./TradeReviewItem.vue"

const props = defineProps<{ contract: TradeContract }>()
const emit = defineEmits<{ changed: [] }>()
const { t } = useI18n()
const auth = useAuthStore()
const trade = useTradeStore()
const ratings: TradeRating[] = [3, 2, 1]
const rating = ref<TradeRating>(3)
const content = ref("")
const isBuyer = computed(() => props.contract.buyerUid === auth.user.uid)
const partnerName = computed(() => recoverChars(props.contract.partner.name))

const reply = async (accept: boolean) => {
  if (await trade.replyContract(props.contract.uid, accept)) emit("changed")
}
const submitReview = async () => {
  if (await trade.writeReview(props.contract.uid, rating.value, content.value.trim())) emit("changed")
}
</script>
