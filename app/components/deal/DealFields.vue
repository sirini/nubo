<template>
  <fieldset class="space-y-5 rounded-xl border border-border/80 bg-card p-4 sm:p-5">
    <legend class="px-1 text-sm font-medium">{{ t("deal.fields") }}</legend>

    <div class="space-y-1.5">
      <Label for="deal-url" class="text-xs text-muted-foreground">{{ t("deal.url") }}</Label>
      <Input id="deal-url" v-model.trim="deal.url" type="url" inputmode="url" maxlength="4000" placeholder="https://" required />
      <label class="inline-flex cursor-pointer items-start gap-2 pt-1 text-xs leading-5 text-muted-foreground">
        <Checkbox v-model="deal.affiliate" class="mt-0.5" /> {{ t("deal.affiliateCheck") }}
      </label>
    </div>

    <div class="space-y-1.5">
      <Label for="deal-official" class="text-xs text-muted-foreground">{{ t("deal.officialUrl") }}</Label>
      <div class="flex flex-col gap-2 sm:flex-row">
        <Input id="deal-official" v-model.trim="deal.officialUrl" type="url" inputmode="url" maxlength="4000" placeholder="https://" />
        <Button type="button" variant="outline" class="shrink-0" :disabled="loading || !(deal.officialUrl || deal.url)" @click="fetchPreview">
          <Spinner v-if="loading" /><DownloadIcon v-else class="size-4" /> {{ t("deal.fetch") }}
        </Button>
      </div>
      <p class="text-xs leading-5 text-muted-foreground">{{ t("deal.fetchHint") }}</p>
    </div>

    <DealAiFill />

    <div v-if="hasPreview" class="space-y-3 rounded-lg border border-border/70 bg-surface/60 p-3">
      <div class="flex gap-3">
        <img
          v-if="deal.previewImage"
          :src="deal.previewImage"
          alt=""
          referrerpolicy="no-referrer"
          class="size-24 shrink-0 rounded-md border border-border/70 bg-background object-contain"
        />
        <div class="min-w-0 flex-1 space-y-2">
          <Input v-model="deal.previewTitle" maxlength="300" :aria-label="t('deal.previewTitle')" :placeholder="t('deal.previewTitle')" />
          <Textarea v-model="deal.previewDescription" maxlength="500" class="min-h-20 resize-y" :aria-label="t('deal.previewDescription')" :placeholder="t('deal.previewDescription')" />
        </div>
      </div>
      <div class="flex flex-wrap justify-end gap-2">
        <Button v-if="deal.previewImage" type="button" variant="ghost" size="sm" @click="deal.previewImage = ''">{{ t("deal.dropImage") }}</Button>
        <Button type="button" variant="ghost" size="sm" @click="dropPreview">{{ t("deal.dropPreview") }}</Button>
      </div>
    </div>

    <div class="grid gap-4 sm:grid-cols-3">
      <div class="space-y-1.5">
        <Label for="deal-price" class="text-xs text-muted-foreground">{{ t("deal.price") }}</Label>
        <Input id="deal-price" v-model.number="deal.price" type="number" inputmode="decimal" min="0" step="any" required />
      </div>
      <div class="space-y-1.5">
        <Label for="deal-original" class="text-xs text-muted-foreground">{{ t("deal.originalPrice") }}</Label>
        <Input id="deal-original" v-model.number="deal.originalPrice" type="number" inputmode="decimal" min="0" step="any" />
      </div>
      <div class="space-y-1.5">
        <Label class="text-xs text-muted-foreground">{{ t("deal.currency") }}</Label>
        <CommonVSelect v-model="deal.currency" class="w-full" :options="currencies" />
      </div>
    </div>
    <p v-if="rate > 0" class="text-sm" role="status">{{ t("deal.rate", { rate }) }}</p>

    <div class="grid gap-4 sm:grid-cols-2">
      <div class="min-w-0 space-y-1.5">
        <Label for="deal-shop" class="text-xs text-muted-foreground">{{ t("deal.shop") }}</Label>
        <Input id="deal-shop" v-model="deal.shop" maxlength="100" :placeholder="linkHost(deal.url)" />
      </div>
      <div class="min-w-0 space-y-1.5">
        <Label for="deal-ends" class="text-xs text-muted-foreground">{{ t("deal.ends") }}</Label>
        <Input id="deal-ends" v-model="ends" type="datetime-local" />
      </div>
      <div class="min-w-0 space-y-1.5 sm:col-span-2">
        <Label for="deal-coupon" class="text-xs text-muted-foreground">{{ t("deal.coupon") }}</Label>
        <Input id="deal-coupon" v-model="deal.coupon" maxlength="200" />
      </div>
    </div>
  </fieldset>
</template>

<script setup lang="ts">
import { DownloadIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import { DEAL_CURRENCIES } from "~/types/deal"
import { applyCleanLinks, fillFromPages } from "~/utils/dealFill"
import DealAiFill from "./DealAiFill.vue"
import { fromLocalInput, linkHost, toLocalInput } from "~/utils/deal"

const { t } = useI18n()
const editor = useEditorStore()
const deal = computed(() => editor.deal)
const loading = ref(false)
const currencies = computed(() => {
  const codes: string[] = [...DEAL_CURRENCIES]
  if (deal.value.currency && !codes.includes(deal.value.currency)) codes.push(deal.value.currency)
  return codes.map((code) => ({ label: code, value: code }))
})
const ends = computed({
  get: () => toLocalInput(deal.value.ends),
  set: (value: string) => (deal.value.ends = fromLocalInput(value)),
})
const rate = computed(() => {
  const { originalPrice, price } = deal.value
  return originalPrice > price && price > 0
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0
})
const opened = ref(false)
const hasPreview = computed(
  () =>
    opened.value ||
    Boolean(deal.value.previewTitle || deal.value.previewDescription || deal.value.previewImage),
)

const fetchPreview = async () => {
  const { url, officialUrl } = deal.value
  loading.value = true
  try {
    const { loadPreview } = useDeal()
    // 한쪽 페이지가 막혀 있어도 다른 쪽에서 읽은 내용은 쓴다.
    const [shop, official] = await Promise.all(
      [url, officialUrl].map((address) => (address ? loadPreview(address).catch(() => null) : null)),
    )
    const shopPage = shop?.success ? shop.result : null
    const officialPage = official?.success ? official.result : null
    if (!shopPage && !officialPage) {
      toast.error(apiErrorText((official ?? shop)?.error, t))
      return
    }
    applyCleanLinks(deal.value, { url, officialUrl }, {
      url: shopPage?.url,
      officialUrl: officialPage?.url,
      affiliate: shopPage?.affiliate,
    })
    // 주소를 바꿔 다시 불러왔을 때 이전 제품의 소개가 남지 않게 한다.
    Object.assign(deal.value, { previewTitle: "", previewDescription: "", previewImage: "" })
    fillFromPages(deal.value, shopPage, officialPage)
    if (!editor.title.trim()) editor.title = (officialPage ?? shopPage)?.title.slice(0, 200) ?? ""
    opened.value = true
    toast.success(t("deal.fetched"))
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    loading.value = false
  }
}
const dropPreview = () => {
  Object.assign(deal.value, { previewTitle: "", previewDescription: "", previewImage: "" })
  opened.value = false
}
</script>
