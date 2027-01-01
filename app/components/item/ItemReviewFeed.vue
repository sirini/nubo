<template>
  <section v-if="result">
    <slot name="header" :summary="result.summary" :write="write"></slot>
    <div v-if="reviews.length" class="divide-y divide-border/70 overflow-hidden rounded-xl border border-border/80 bg-card">
      <ItemReviewCard
        v-for="review in reviews"
        :key="review.uid"
        :review="review"
        :show-item="showItem"
        :show-writer="!filter.userUid"
        @edit="write({ ...review.item, kind: review.kind })"
        @remove="askRemove(review.uid)"
      />
    </div>
    <slot v-else name="empty"></slot>
    <div v-if="reviews.length && reviews.length < result.summary.count && !finished" class="mt-3 text-center">
      <Button variant="outline" size="sm" :disabled="loading" @click="more"><Spinner v-if="loading" />{{ t("itemReview.more") }}</Button>
    </div>

    <ItemReviewDialog v-model:target="target" @saved="reload" />
    <CommonVConfirmDialog
      v-model="isRemoving"
      :title="t('common.delete')"
      :desc="t('itemReview.removeConfirm')"
      :confirm-text="t('common.delete')"
      :cancel-text="t('common.cancel')"
      variant="destructive"
      @confirm="drop(removing)"
    />
  </section>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import type { ItemReview, ItemReviewListParam, ItemReviewTarget } from "~/types/item"
import ItemReviewCard from "./ItemReviewCard.vue"
import ItemReviewDialog from "./ItemReviewDialog.vue"

// 한 아이템, 한 회원, 또는 같은 답을 고른 후기를 모아 보여 주고 그 자리에서 쓰고 고친다.
const props = defineProps<{ filter: ItemReviewListParam; showItem?: boolean }>()
const { t } = useI18n()
const route = useRoute()
const auth = useAuthStore()
const { loadReviews, removeReview } = useItem()
const BUNCH = 10
const target = ref<ItemReviewTarget | null>(null)
// 확인 창은 닫힌 다음에 confirm을 보내므로, 닫힐 때 지울 번호를 비우면 안 된다.
const isRemoving = ref(false)
const removing = ref(0)
const askRemove = (uid: number) => {
  removing.value = uid
  isRemoving.value = true
}
const loading = ref(false)
const finished = ref(false)
const added = ref<ItemReview[]>([])

// 후기 API가 없는 예전 GOAPI에서는 조용히 숨긴다.
const { data, refresh } = await useAsyncData(
  `item-reviews-${JSON.stringify(props.filter)}`,
  () => loadReviews({ ...props.filter, bunch: BUNCH }).catch(() => null),
)
const result = computed(() => (data.value?.success ? data.value.result : null))
const reviews = computed(() => [...(result.value?.items ?? []), ...added.value])

const reload = async () => {
  await refresh()
  added.value = []
  finished.value = false
}
const write = (item: ItemReviewTarget) => {
  if (!auth.isLoggedIn) return navigateTo({ path: "/auth/login", query: { redirect: route.fullPath } })
  target.value = item
}
const more = async () => {
  const last = reviews.value.at(-1)
  if (!last) return
  loading.value = true
  try {
    const response = await loadReviews({ ...props.filter, sinceUid: last.uid, bunch: BUNCH })
    if (!response.success) throw new Error(response.error)
    added.value.push(...response.result.items)
    finished.value = response.result.items.length < BUNCH
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    loading.value = false
  }
}
const drop = async (uid: number) => {
  try {
    const response = await removeReview(uid)
    if (!response.success) throw new Error(response.error)
    toast.success(t("itemReview.removed"))
    await reload()
  } catch (e) {
    toast.error(apiErrorText(e, t))
  }
}
</script>
