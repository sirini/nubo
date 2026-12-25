<template>
  <fieldset class="grid gap-4 rounded-xl border border-border/80 bg-card p-4 sm:grid-cols-2 sm:p-5">
    <legend class="px-1 text-sm font-medium">{{ t("trade.fields") }}</legend>
    <div class="space-y-1.5">
      <Label class="text-xs text-muted-foreground">{{ t("trade.priceType") }}</Label>
      <CommonVSelect v-model="trade.form.priceType" class="w-full" :options="priceOptions" />
    </div>
    <div class="space-y-1.5">
      <Label for="trade-price" class="text-xs text-muted-foreground">{{ t("trade.price") }}</Label>
      <Input id="trade-price" v-model.number="trade.form.price" type="number" inputmode="numeric" min="0" step="1" :disabled="trade.form.priceType === TRADE_PRICE.FREE" />
    </div>
    <div class="space-y-1.5">
      <Label class="text-xs text-muted-foreground">{{ t("trade.condition") }}</Label>
      <CommonVSelect v-model="trade.form.productCondition" class="w-full" :options="conditionOptions" />
    </div>
    <div class="space-y-1.5">
      <Label for="trade-brand" class="text-xs text-muted-foreground">{{ t("trade.brandOptional") }}</Label>
      <Input id="trade-brand" v-model="trade.form.brand" maxlength="100" />
    </div>
    <div class="space-y-1.5">
      <Label class="text-xs text-muted-foreground">{{ t("trade.shipping") }}</Label>
      <CommonVSelect v-model="trade.form.shippingType" class="w-full" :options="shippingOptions" />
    </div>
    <div v-if="trade.form.shippingType !== TRADE_SHIPPING.PARCEL" class="space-y-1.5">
      <Label for="trade-location" class="text-xs text-muted-foreground">{{ t("trade.location") }}</Label>
      <Input id="trade-location" v-model="trade.form.location" maxlength="100" :placeholder="t('trade.locationPlaceholder')" />
    </div>
    <p class="text-xs text-muted-foreground sm:col-span-2">{{ t("trade.photoHint") }}</p>
  </fieldset>
</template>

<script setup lang="ts">
import { TRADE_PRICE, TRADE_SHIPPING } from "~/types/trade"
import { tradeConditionKeys, tradeShippingKeys } from "~/utils/trade"

const { t } = useI18n()
const trade = useTradeStore()
const priceOptions = computed(() => [
  { label: t("trade.fixed"), value: TRADE_PRICE.FIXED },
  { label: t("trade.negotiable"), value: TRADE_PRICE.NEGOTIABLE },
  { label: t("trade.free"), value: TRADE_PRICE.FREE },
])
const conditionOptions = computed(() => tradeConditionKeys.map((key, value) => ({ label: t(key), value })))
const shippingOptions = computed(() => tradeShippingKeys.map((key, value) => ({ label: t(key), value })))
</script>
