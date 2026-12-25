<template>
  <div class="mx-auto max-w-[84rem] px-3 py-3 sm:px-6 sm:py-6">
    <template v-if="!isSearching">
      <slot name="intro">
        <h1 class="sr-only">{{ t("blockSkin.mainTitle", { title: config.public.title }) }}</h1>
      </slot>

      <SpotlightSection class="mb-6" />

      <!-- 7:5와 5:7이 번갈아 맞물리는 블록 -->
      <div v-if="sections.length" class="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div
          v-for="(section, index) in sections"
          :key="section.config.id"
          class="min-w-0"
          :class="blockSpan(index)"
        >
          <BlockPanel :section="section" :trades="trades[section.config.id]" />
        </div>
      </div>

      <nav
        v-if="otherBoards.length"
        class="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-lg bg-card px-6 py-5"
        :aria-label="t('blockSkin.otherBoards')"
      >
        <span class="text-sm font-bold">{{ t("blockSkin.otherBoards") }}</span>
        <NuxtLink
          v-for="board in otherBoards"
          :key="board.id"
          :to="`/board/${board.id}/page/1`"
          class="text-sm font-semibold hover:underline"
          :style="{ color: `var(--board-${board.id}-text, var(--foreground))` }"
        >
          {{ recoverChars(board.name) }}
        </NuxtLink>
      </nav>
    </template>

    <header v-else class="py-6">
      <h1 class="nubo-page-title">{{ t("search.resultsTitle", { keyword }) }}</h1>
      <p class="mt-2 text-sm text-muted-foreground">
        {{ t("search.resultsSubtitle", { option: searchOptionLabel }) }}
      </p>
    </header>

    <section v-if="feed || isSearching" :class="isSearching ? '' : 'mt-12'" aria-labelledby="block-feed-title">
      <div class="mb-4 flex items-end justify-between gap-4">
        <h2
          id="block-feed-title"
          class="text-2xl sm:text-3xl"
          :class="isSearching ? 'sr-only' : ''"
          style="font-family: var(--font-display, inherit); font-weight: 600"
        >
          {{ isSearching ? t("board.postList") : t("blockSkin.latestTitle") }}
        </h2>
        <Button
          v-if="!isSearching && isLoggedIn && firstBoardId"
          class="gap-1.5"
          as-child
        >
          <NuxtLink :to="`/board/${firstBoardId}/write`">
            <PenLineIcon class="size-4" /> {{ t("board.writePost") }}
          </NuxtLink>
        </Button>
      </div>

      <ul v-if="posts.length" class="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <li v-for="post in posts" :key="`${post.id}-${post.uid}`" class="min-w-0">
          <BlockFeedItem :post="post" :board-name="boardNames.get(post.id) || post.id" />
        </li>
      </ul>
      <p v-else class="rounded-lg bg-card px-6 py-16 text-center text-sm text-muted-foreground">
        {{ t("home.noPosts") }}
      </p>

      <Button
        v-if="!isLastPost && posts.length"
        variant="outline"
        class="mt-4 h-12 w-full gap-2 bg-card font-semibold"
        :disabled="loadingMore"
        @click="loadMore"
      >
        <LoaderCircleIcon v-if="loadingMore" class="size-4 animate-spin" />
        {{ loadingMore ? t("common.loading") : t("home.loadMore") }}
      </Button>
      <p v-else-if="posts.length" class="nubo-meta py-6 text-center">
        {{ t("home.allPostsLoaded") }}
      </p>
    </section>
  </div>
</template>

<script setup lang="ts">
import SpotlightSection from "~/components/board/SpotlightSection.vue"
import { LoaderCircleIcon, PenLineIcon } from "lucide-vue-next"
import { useNuboHomeContext } from "~/providers/contexts/home"
import { BOARD, SEARCH } from "~/types/board"
import type { HomePostResult } from "~/types/home"
import type { TradeInfo } from "~/types/trade"
import BlockFeedItem from "./components/BlockFeedItem.vue"
import BlockPanel from "./components/BlockPanel.vue"

defineOptions({ name: "NuboBlockHome" })
// 소개가 중심인 홈은 게시판 블록만 남기고 이어지는 글 목록을 끈다.
withDefaults(defineProps<{ feed?: boolean }>(), { feed: true })

// 홈 요청 수를 제한한다. 넘치는 게시판은 이름으로만 안내한다.
const MAX_BLOCKS = 6

const config = useRuntimeConfig()
const route = useRoute()
const { t } = useI18n()
const {
  getPostsById,
  getTradesById,
  isLastPost,
  isLoggedIn,
  keyword,
  loadMorePosts,
  menus,
  option,
  optionLabels,
  posts,
} = useNuboHomeContext()

const isSearching = computed(
  () => typeof route.params.keyword === "string" && route.params.keyword.length > 1,
)
const boards = computed(() => menus.value.flatMap((group) => group.boards))
const boardNames = computed(() => new Map(boards.value.map((board) => [board.id, board.name])))
const firstBoardId = computed(() => boards.value[0]?.id || "")
const searchOptionLabel = computed(
  () =>
    ({
      [SEARCH.TITLE]: t("search.optionTitle"),
      [SEARCH.CONTENT]: t("search.optionContent"),
      [SEARCH.WRITER]: t("search.optionWriter"),
      [SEARCH.TAG]: t("search.optionTag"),
      [SEARCH.IMAGEDESC]: t("search.optionImageDesc"),
    })[option.value] ||
    optionLabels.value[option.value] ||
    t("search.optionTitle"),
)

const sections = ref<HomePostResult[]>([])
const trades = ref<Record<string, Record<number, TradeInfo>>>({})

if (!isSearching.value) {
  const targets = boards.value.slice(0, MAX_BLOCKS)
  const [loaded, prices] = await Promise.all([
    Promise.all(targets.map((board) => getPostsById(board.id, 8).catch(() => null))),
    Promise.all(
      targets
        .filter((board) => board.type === BOARD.TRADE)
        .map(async (board) => [board.id, await getTradesById(board.id).catch(() => ({}))] as const),
    ),
  ])
  sections.value = loaded.filter((item): item is HomePostResult => Boolean(item?.config.id))
  trades.value = Object.fromEntries(prices)
}

const otherBoards = computed(() => {
  const shown = new Set(sections.value.map((section) => section.config.id))
  return isSearching.value ? [] : boards.value.filter((board) => !shown.has(board.id))
})

const blockSpan = (index: number) => {
  if (index === sections.value.length - 1 && index % 2 === 0) return "lg:col-span-12"
  return index % 4 === 0 || index % 4 === 3 ? "lg:col-span-7" : "lg:col-span-5"
}

const loadingMore = ref(false)
const loadMore = async () => {
  loadingMore.value = true
  try {
    await loadMorePosts()
  } finally {
    loadingMore.value = false
  }
}
</script>
