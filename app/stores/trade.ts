import { defineStore } from "pinia"
import type { LocationQuery } from "vue-router"
import { toast } from "vue-sonner"
import {
  TRADE_CONDITION,
  TRADE_PRICE,
  TRADE_SHIPPING,
  TRADE_STATUS,
  type TradeContract,
  type TradeFilter,
  type TradeForm,
  type TradeInfo,
  type TradeListItem,
  type TradeRating,
  type TradeReputation,
  type TradeStatus,
  type TradeViewResult,
  type TradeWatchState,
} from "~/types/trade"
import { emptyTradeFilter, tradeFilterFromQuery, tradeFilterToQuery } from "~/utils/trade"

const emptyTrade = (): TradeInfo => ({
  uid: 0,
  brand: "",
  price: 0,
  priceType: TRADE_PRICE.FIXED,
  currency: "KRW",
  productCondition: TRADE_CONDITION.USED,
  location: "",
  shippingType: TRADE_SHIPPING.PARCEL,
  status: TRADE_STATUS.AVAILABLE,
  completed: 0,
})

export const useTradeStore = defineStore("trade", () => {
  const { t } = useI18n()
  const api = useTrade()
  const { loadPost, writePost, modifyPost } = api
  const current = ref<TradeInfo>(emptyTrade())
  const watching = ref<TradeWatchState | null>(null)
  const seller = ref<TradeReputation | null>(null)
  const contract = ref<TradeContract | null>(null)
  const items = ref<Record<number, TradeInfo>>({})
  const form = reactive<TradeForm>({ ...emptyTrade() })
  const filter = ref<TradeFilter>(emptyTradeFilter())
  const isBusy = ref(false)

  const setList = (list: TradeListItem[]) => {
    items.value = Object.fromEntries(list.map((item) => [item.post.uid, item.trade]))
  }
  const setView = (result: TradeViewResult) => {
    current.value = result.trade
    watching.value = result.watch ?? null
    seller.value = result.seller ?? null
    contract.value = result.contract ?? null
  }
  const setFilter = (query: LocationQuery) => {
    filter.value = tradeFilterFromQuery(query)
  }
  const filterQuery = computed(() => tradeFilterToQuery(filter.value))

  const resetForm = () => Object.assign(form, emptyTrade())
  const validate = () => {
    if (form.priceType !== TRADE_PRICE.FREE && !(form.price > 0)) return t("trade.needPrice")
    if (form.shippingType !== TRADE_SHIPPING.PARCEL && form.location.trim().length < 2) {
      return t("trade.needLocation")
    }
    return ""
  }

  // 요청 하나가 끝날 때까지 같은 버튼을 다시 누르지 못하게 하고, 실패 이유를 알린다.
  const run = async (
    request: () => Promise<{ success: boolean; error: string }>,
    done?: string,
  ): Promise<boolean> => {
    if (isBusy.value) return false
    isBusy.value = true
    try {
      const response = await request()
      if (!response.success) {
        toast.error(apiErrorText(response.error, t))
        return false
      }
      if (done) toast.success(done)
      return true
    } catch (e) {
      toast.error(apiErrorText(e, t))
      return false
    } finally {
      isBusy.value = false
    }
  }

  const changeStatus = async (boardUid: number, postUid: number, status: TradeStatus) => {
    const changed = await run(
      () => api.updateStatus(boardUid, postUid, status),
      t("trade.statusChanged"),
    )
    if (changed) current.value.status = status
    return changed
  }
  const toggleWatch = (boardUid: number, postUid: number) => {
    const next = !watching.value?.mine
    return run(async () => {
      const response = await api.updateWatch(boardUid, postUid, next)
      if (response.success) watching.value = response.result
      return response
    }, next ? t("trade.watchAdded") : t("trade.watchRemoved"))
  }
  const requestContract = (boardUid: number, postUid: number, buyerUid: number) =>
    run(() => api.requestContract(boardUid, postUid, buyerUid), t("trade.requested"))
  const replyContract = (contractUid: number, accept: boolean) =>
    run(
      () => api.replyContract(contractUid, accept),
      accept ? t("trade.confirmed") : t("trade.requestCanceled"),
    )
  const writeReview = (contractUid: number, rating: TradeRating, content: string) =>
    run(() => api.writeReview(contractUid, rating, content), t("trade.reviewSaved"))

  const refresh = async (boardId: string, postUid: number) => {
    try {
      const response = await api.reloadView(boardId, postUid)
      if (response.success && response.result?.trade) setView(response.result)
    } catch {
      // 이미 처리된 요청이라 화면 갱신 실패는 다음 방문 때 맞춰진다.
    }
  }

  return {
    current,
    watching,
    seller,
    contract,
    items,
    form,
    filter,
    filterQuery,
    isBusy,
    setList,
    setView,
    setFilter,
    resetForm,
    validate,
    loadPost,
    writePost,
    modifyPost,
    changeStatus,
    refresh,
    toggleWatch,
    requestContract,
    replyContract,
    writeReview,
  }
})
