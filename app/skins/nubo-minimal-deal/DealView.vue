<template>
  <BoardViewShell>
    <header class="mb-6">
      <h1 class="break-keep text-2xl font-semibold leading-snug tracking-[-0.03em] sm:text-3xl">{{ recoverChars(view.post.title) }}</h1>
      <p class="nubo-meta mt-3 flex flex-wrap items-center gap-x-1.5">
        <NuxtLink :to="`/user/${view.post.writer.uid}`" class="font-medium text-foreground hover:underline">{{ recoverChars(view.post.writer.name) }}</NuxtLink>
        <UserMemo editable :user="view.post.writer" />
        <UserInlineBadges v-if="view.post.writer.badges?.length" :badges="view.post.writer.badges" />
        <span>· {{ dateFull(view.post.submitted) }}<PostEdited :submitted="view.post.submitted" :modified="view.post.modified" /> · {{ t("board.views") }} {{ num(view.post.hit) }}</span>
      </p>
    </header>
    <div v-if="view.post.deal" class="grid gap-6" :class="cover ? 'lg:grid-cols-2 lg:gap-8' : ''">
      <div v-if="cover" class="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-surface">
        <img :src="cover" :alt="recoverChars(view.post.title)" referrerpolicy="no-referrer" class="size-full object-contain" />
      </div>
      <DealPanel
        :deal="view.post.deal"
        :board-uid="config.uid"
        :post-uid="view.post.uid"
        :can-manage="isWriter || isAdmin"
        @closed="setClosed"
        @reported="setReported"
      />
    </div>
    <DealIntro v-if="view.post.deal" :deal="view.post.deal" />
  </BoardViewShell>
</template>

<script setup lang="ts">
import BoardViewShell from "~/components/board/view/BoardViewShell.vue"
import PostEdited from "~/components/board/view/PostEdited.vue"
import DealIntro from "~/components/deal/DealIntro.vue"
import DealPanel from "~/components/deal/DealPanel.vue"
import { useNuboViewContext } from "~/providers/contexts/view"

const { t } = useI18n()
const { config, isAdmin, isWriter, view } = useNuboViewContext()
const cover = computed(
  () =>
    view.value.post.deal?.previewImage ||
    (view.value.images[0] ? getPreviewImage(view.value.images[0].thumbnail.large) : ""),
)
const setReported = (result: { reports: number; closed: boolean }) => {
  const deal = view.value.post.deal
  if (!deal) return
  Object.assign(deal, { reported: true, reports: result.reports })
  if (result.closed) setClosed(true)
}
const setClosed = (closed: boolean) => {
  const deal = view.value.post.deal
  if (!deal) return
  deal.closed = closed
  deal.ended = closed || (deal.ends > 0 && deal.ends <= Date.now())
}
</script>
