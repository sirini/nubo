<template>
  <form class="mb-6 rounded-xl border border-border/80 bg-card p-4" @submit.prevent="apply">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <label class="inline-flex cursor-pointer items-center gap-2 text-sm">
        <Checkbox :model-value="form.open" @update:model-value="toggleOpen" /> {{ t("trade.openOnly") }}
      </label>
      <div class="flex items-center gap-2">
        <Button type="button" variant="ghost" size="sm" class="h-9 gap-1.5" :aria-expanded="expanded" aria-controls="trade-filter-detail" @click="expanded = !expanded">
          <SlidersHorizontalIcon class="size-4" /> {{ t("trade.filter") }}
          <span v-if="detailCount" class="tabular-nums">{{ detailCount }}</span>
        </Button>
        <CommonVSelect :model-value="form.sort || 'latest'" :options="sortOptions" class="w-36" :aria-label="t('trade.sort')" @update:model-value="changeSort" />
      </div>
    </div>

    <div v-if="expanded" id="trade-filter-detail" class="mt-4 grid gap-4 border-t border-border/70 pt-4 sm:grid-cols-2 lg:grid-cols-4">
      <fieldset class="space-y-1.5">
        <legend class="text-xs text-muted-foreground">{{ t("trade.priceRange") }}</legend>
        <div class="mt-1.5 flex items-center gap-1.5">
          <Input v-model="minPrice" type="number" inputmode="numeric" min="0" :aria-label="t('trade.minPrice')" :placeholder="t('trade.minPrice')" />
          <span aria-hidden="true">–</span>
          <Input v-model="maxPrice" type="number" inputmode="numeric" min="0" :aria-label="t('trade.maxPrice')" :placeholder="t('trade.maxPrice')" />
        </div>
      </fieldset>
      <div class="space-y-1.5">
        <Label class="text-xs text-muted-foreground">{{ t("trade.condition") }}</Label>
        <CommonVSelect v-model="condition" class="w-full" :options="conditionOptions" />
      </div>
      <div class="space-y-1.5">
        <Label class="text-xs text-muted-foreground">{{ t("trade.shipping") }}</Label>
        <CommonVSelect v-model="shipping" class="w-full" :options="shippingOptions" />
      </div>
      <div class="space-y-1.5">
        <Label for="trade-filter-location" class="text-xs text-muted-foreground">{{ t("trade.location") }}</Label>
        <Input id="trade-filter-location" v-model="form.location" maxlength="100" :placeholder="t('trade.locationPlaceholder')" />
      </div>
      <div class="flex justify-end gap-2 sm:col-span-2 lg:col-span-4">
        <Button type="button" variant="ghost" size="sm" @click="clear">{{ t("trade.clearFilter") }}</Button>
        <Button type="submit" size="sm">{{ t("trade.applyFilter") }}</Button>
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import { SlidersHorizontalIcon } from "lucide-vue-next"
import { useNuboListContext } from "~/providers/contexts/list"
import type { TradeProductCondition, TradeShippingType, TradeSort } from "~/types/trade"
import { emptyTradeFilter, tradeConditionKeys, tradeFilterToQuery, tradeShippingKeys } from "~/utils/trade"

const ANY = -1
const { t } = useI18n()
const { config } = useNuboListContext()
const trade = useTradeStore()
const form = reactive({ ...trade.filter })
const minPrice = ref<number | string>(form.minPrice ?? "")
const maxPrice = ref<number | string>(form.maxPrice ?? "")
const condition = ref<number>(form.condition ?? ANY)
const shipping = ref<number>(form.shipping ?? ANY)
const detailCount = computed(() => {
  const { open: _open, sort: _sort, ...detail } = trade.filterQuery
  return Object.keys(detail).length
})
const expanded = ref(detailCount.value > 0)

const sortOptions = computed(() => [
  { label: t("trade.sortLatest"), value: "latest" },
  { label: t("trade.sortPriceAsc"), value: "priceAsc" },
  { label: t("trade.sortPriceDesc"), value: "priceDesc" },
])
const conditionOptions = computed(() => [
  { label: t("trade.any"), value: ANY },
  ...tradeConditionKeys.map((key, value) => ({ label: t(key), value })),
])
const shippingOptions = computed(() => [
  { label: t("trade.any"), value: ANY },
  ...tradeShippingKeys.map((key, value) => ({ label: t(key), value })),
])

const price = (value: number | string) => {
  const parsed = Math.floor(Number(value))
  return value !== "" && Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null
}
const apply = () => {
  form.minPrice = price(minPrice.value)
  form.maxPrice = price(maxPrice.value)
  form.condition = condition.value === ANY ? null : (condition.value as TradeProductCondition)
  form.shipping = shipping.value === ANY ? null : (shipping.value as TradeShippingType)
  return navigateTo({ path: `/board/${config.value.id}/page/1`, query: tradeFilterToQuery(form) })
}
const toggleOpen = (checked: boolean | "indeterminate") => {
  form.open = checked === true
  return apply()
}
const changeSort = (value: string | number | undefined) => {
  form.sort = (value === "latest" ? "" : value) as TradeSort
  return apply()
}
const clear = () => {
  Object.assign(form, emptyTradeFilter())
  return navigateTo(`/board/${config.value.id}/page/1`)
}
</script>
