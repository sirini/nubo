<template>
  <div class="space-y-5">
    <DealPrice :deal="deal" large />
    <p v-if="deal.ended" class="rounded-lg border border-border/80 bg-surface px-4 py-3 text-sm" role="status">
      {{ t("deal.endedNotice") }}
    </p>

    <dl v-if="facts.length" class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-y border-border/70 py-4 text-sm">
      <template v-for="fact in facts" :key="fact.label">
        <dt class="text-muted-foreground">{{ fact.label }}</dt>
        <dd class="min-w-0 break-words text-foreground">{{ fact.value }}</dd>
      </template>
    </dl>

    <div class="space-y-2">
      <Button size="lg" class="w-full gap-2" :variant="deal.ended ? 'outline' : 'default'" as-child>
        <a :href="deal.url" target="_blank" rel="sponsored nofollow noopener">
          {{ t("deal.visit", { shop: shopName }) }} <ExternalLinkIcon class="size-4" />
        </a>
      </Button>
      <p v-if="deal.affiliate" class="text-sm font-medium text-foreground">{{ t("deal.affiliateNotice") }}</p>
      <p v-if="stale" class="text-xs leading-5 text-muted-foreground">{{ t("deal.checkPrice", { date: date(deal.checked) }) }}</p>
      <p class="text-xs leading-5 text-muted-foreground">{{ t("deal.disclaimer") }}</p>
    </div>

    <Button v-if="canManage" variant="outline" size="sm" :disabled="saving" @click="toggleClosed">
      {{ deal.closed ? t("deal.reopen") : t("deal.close") }}
    </Button>
  </div>
</template>

<script setup lang="ts">
import { ExternalLinkIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import type { DealInfo } from "~/types/deal"
import { linkHost, needsPriceCheck } from "~/utils/deal"
import DealPrice from "./DealPrice.vue"

const props = defineProps<{ deal: DealInfo; boardUid: number; postUid: number; canManage: boolean }>()
const emit = defineEmits<{ closed: [value: boolean] }>()
const { t } = useI18n()
const saving = ref(false)
// 서버와 브라우저가 다른 시각으로 다른 화면을 그리지 않도록 화면이 붙은 뒤에 판단한다.
const stale = ref(false)
onMounted(() => (stale.value = needsPriceCheck(props.deal, Date.now())))

const shopName = computed(() => recoverChars(props.deal.shop) || linkHost(props.deal.url))
const facts = computed(() =>
  [
    { label: t("deal.shop"), value: shopName.value },
    { label: t("deal.couponLabel"), value: recoverChars(props.deal.coupon) },
    { label: t("deal.endsLabel"), value: props.deal.ends ? dateFull(props.deal.ends) : "" },
  ].filter((fact) => fact.value),
)

const toggleClosed = async () => {
  saving.value = true
  const closed = !props.deal.closed
  try {
    const response = await useDeal().updateClosed(props.boardUid, props.postUid, closed)
    if (!response.success) {
      toast.error(apiErrorText(response.error, t))
      return
    }
    emit("closed", closed)
    toast.success(closed ? t("deal.closedToast") : t("deal.reopenedToast"))
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    saving.value = false
  }
}
</script>
