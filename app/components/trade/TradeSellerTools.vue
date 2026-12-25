<template>
  <div class="space-y-3">
    <fieldset>
      <legend class="text-xs text-muted-foreground">{{ t("trade.changeStatus") }}</legend>
      <div class="mt-2 flex flex-wrap gap-1.5">
        <Button
          v-for="(label, value) in tradeStatusKeys"
          :key="value"
          size="sm"
          :variant="trade.current.status === value ? 'default' : 'outline'"
          :aria-pressed="trade.current.status === value"
          :disabled="trade.isBusy || trade.current.status === value"
          @click="changeStatus(value as TradeStatus)"
        >
          {{ t(label) }}
        </Button>
      </div>
    </fieldset>
    <Button v-if="canSelectBuyer" size="sm" variant="outline" class="gap-1.5" @click="openPartners">
      <UserCheckIcon class="size-3.5" /> {{ t("trade.selectBuyer") }}
    </Button>

    <Dialog v-model:open="selecting">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{{ t("trade.selectBuyer") }}</DialogTitle>
          <DialogDescription>{{ t("trade.selectBuyerDesc") }}</DialogDescription>
        </DialogHeader>
        <p v-if="loading" class="py-6 text-center text-sm text-muted-foreground" role="status">{{ t("common.loading") }}</p>
        <ul v-else-if="partners.length" class="max-h-80 divide-y divide-border/60 overflow-y-auto">
          <li v-for="partner in partners" :key="partner.user.uid" class="flex items-center gap-3 py-2.5">
            <Avatar class="size-9 border border-border/70">
              <AvatarImage :src="partner.user.profile" alt="" />
              <AvatarFallback class="text-xs">{{ recoverChars(partner.user.name).charAt(0) }}</AvatarFallback>
            </Avatar>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium">{{ recoverChars(partner.user.name) }} <UserMemo :user="partner.user" /></p>
              <p class="nubo-meta">
                {{ partner.askedHere ? t("trade.askedHere") : t("trade.lastChat", { date: date(partner.lastChat) }) }}
              </p>
            </div>
            <Button size="sm" :disabled="trade.isBusy" @click="select(partner.user.uid)">{{ t("trade.selectAction") }}</Button>
          </li>
        </ul>
        <p v-else class="py-6 text-center text-sm leading-6 text-muted-foreground">{{ t("trade.noPartners") }}</p>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { UserCheckIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import { TRADE_STATUS, type TradePartner, type TradeStatus } from "~/types/trade"
import { tradeStatusKeys } from "~/utils/trade"

const props = defineProps<{ boardUid: number; postUid: number; isOwner: boolean }>()
const emit = defineEmits<{ changed: [] }>()
const { t } = useI18n()
const trade = useTradeStore()
const { loadPartners } = useTrade()
const selecting = ref(false)
const loading = ref(false)
const partners = ref<TradePartner[]>([])
// 구매자 지정은 판매자 본인만 할 수 있다. 예전 GOAPI에서는 seller 정보가 없어 숨긴다.
const canSelectBuyer = computed(
  () =>
    props.isOwner &&
    trade.seller !== null &&
    !trade.contract &&
    trade.current.status !== TRADE_STATUS.WITHDRAWN,
)

const changeStatus = async (status: TradeStatus) => {
  if (await trade.changeStatus(props.boardUid, props.postUid, status)) emit("changed")
}
const openPartners = async () => {
  selecting.value = true
  loading.value = true
  try {
    const response = await loadPartners(props.boardUid, props.postUid)
    partners.value = response.success ? (response.result ?? []) : []
    if (!response.success) toast.error(apiErrorText(response.error, t))
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    loading.value = false
  }
}
const select = async (buyerUid: number) => {
  if (!(await trade.requestContract(props.boardUid, props.postUid, buyerUid))) return
  selecting.value = false
  emit("changed")
}
</script>
