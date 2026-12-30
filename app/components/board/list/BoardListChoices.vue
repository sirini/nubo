<template>
  <div v-if="categories.length || hasSorts" class="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
    <nav v-if="categories.length" class="flex min-w-0 gap-1 overflow-x-auto py-1" :aria-label="t('board.categoryFilter')">
      <NuxtLink
        v-for="item in categories"
        :key="item.uid"
        :to="choiceUrl({ category: item.uid })"
        class="shrink-0 rounded-full px-3 py-1.5 text-sm leading-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        :class="choice.category === item.uid ? 'bg-foreground font-medium text-background' : 'text-muted-foreground hover:bg-accent hover:text-foreground'"
        :aria-current="choice.category === item.uid ? 'true' : undefined"
      >{{ item.name }}</NuxtLink>
    </nav>
    <nav v-if="hasSorts" class="-ml-2 flex shrink-0 sm:ml-auto" :aria-label="t('board.sortLabel')">
      <NuxtLink
        v-for="sort in BOARD_SORTS"
        :key="sort"
        :to="choiceUrl({ sort })"
        rel="nofollow"
        class="rounded px-2 py-1.5 text-sm leading-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        :class="choice.sort === sort ? 'font-semibold text-foreground' : 'text-muted-foreground hover:text-foreground'"
        :aria-current="choice.sort === sort ? 'true' : undefined"
      >{{ t(LABELS[sort]) }}</NuxtLink>
    </nav>
  </div>
</template>

<script setup lang="ts">
import type { MessageKey } from "~/locales"
import { useNuboListContext } from "~/providers/contexts/list"
import { BOARD } from "~/types/board"

// 분류별로 골라 보기와 늘어놓는 순서. 고를 것이 없으면 아무것도 그리지 않는다.
const LABELS: Record<BoardSort, MessageKey> = {
  "": "board.sortRecent",
  views: "board.sortViews",
  likes: "board.sortLikes",
  comments: "board.sortComments",
}
const { t } = useI18n()
const route = useRoute()
const { choice, choiceUrl, config } = useNuboListContext()
const categories = computed(() => {
  const all = config.value.useCategory ? config.value.category : []
  if (all.length < 2) return []
  return [{ uid: 0, name: t("board.categoryAll") }, ...all.map((item) => ({ uid: item.uid, name: recoverChars(item.name) }))]
})
// 거래 게시판은 가격순이 따로 있고, 검색 결과는 늘 최신순이다.
const hasSorts = computed(() => config.value.uid > 0 && config.value.type !== BOARD.TRADE && !route.params.keyword)
</script>
