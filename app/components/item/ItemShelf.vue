<template>
  <ItemReviewFeed v-if="kinds.length" id="item-shelf" class="scroll-mt-24" :filter="{ userUid: user.uid }" show-item>
    <template #header="{ summary, write }">
      <div v-if="mine || summary.count" class="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-sm font-semibold">
          {{ mine ? t("itemReview.shelfMine") : t("itemReview.shelf") }} <span v-if="summary.count" class="nubo-meta ml-1">{{ num(summary.count) }}</span>
        </h2>
        <Button v-if="mine" type="button" size="sm" variant="outline" @click="picking = true"><PlusIcon class="size-4" /> {{ t("itemReview.shelfAdd") }}</Button>
      </div>
      <Dialog v-if="mine" v-model:open="picking">
        <DialogContent class="max-h-[90dvh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{{ t("itemReview.shelfPick") }}</DialogTitle>
            <DialogDescription>{{ t("itemReview.shelfPickDesc") }}</DialogDescription>
          </DialogHeader>
          <ItemSearch id="shelf-search" :label="t('itemReview.shelfPick')" :texts="texts" @select="(item) => { picking = false; write(item) }" />
        </DialogContent>
      </Dialog>
    </template>
    <template #empty>
      <p v-if="mine" class="rounded-xl border border-dashed border-border/80 px-5 py-10 text-center text-sm leading-6 text-muted-foreground">{{ t("itemReview.shelfEmpty") }}</p>
    </template>
  </ItemReviewFeed>
</template>

<script setup lang="ts">
import { PlusIcon } from "lucide-vue-next"
import ItemReviewFeed from "./ItemReviewFeed.vue"
import ItemSearch from "./ItemSearch.vue"

// 프로필에 붙는, 회원이 써 본 아이템 모음. 아이템 종류를 만들지 않은 사이트에서는 보이지 않는다.
const props = defineProps<{ user: { uid: number; name: string } }>()
const { t } = useI18n()
const auth = useAuthStore()
const { kinds, loadKinds } = useItemKinds()
const picking = ref(false)
const mine = computed(() => auth.isLoggedIn && props.user.uid === auth.user.uid)
const texts = computed(() => ({
  empty: t("itemReview.pickerEmpty"),
  requestDesc: auth.isAdmin ? t("item.createDesc") : t("itemReview.requestDesc"),
  createSubmit: t("itemReview.createSubmit"),
  requested: t("itemReview.requestSent"),
  created: t("item.created"),
  listed: t("item.alreadyListed"),
}))

await loadKinds()
</script>
