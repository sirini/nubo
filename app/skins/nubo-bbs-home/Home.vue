<template>
  <div>
    <template v-if="!isSearching">
      <slot name="intro">
        <h1 class="sr-only">{{ t("blockSkin.mainTitle", { title: siteName }) }}</h1>
      </slot>
      <BbsMenuScreen :title="menuTitle || t('bbsSkin.menuTitle', { title: siteName })" />
    </template>

    <div class="mx-auto max-w-[84rem] px-4 pb-20 sm:px-6">
      <header v-if="isSearching" class="pt-10">
        <h1 class="nubo-page-title">{{ t("search.resultsTitle", { keyword }) }}</h1>
        <p class="mt-2 text-sm text-muted-foreground">{{ t("search.resultsSubtitle", { option: searchOptionLabel }) }}</p>
      </header>
      <SpotlightSection v-else class="mt-10" />

      <section class="mt-10" aria-labelledby="bbs-latest-title">
        <div class="mb-4 flex items-end justify-between gap-4">
          <h2 id="bbs-latest-title" class="bbs-pixel text-[22px] font-bold leading-snug" :class="isSearching ? 'sr-only' : ''">
            {{ isSearching ? t("board.postList") : t("bbsSkin.latestTitle") }}
          </h2>
          <Button v-if="!isSearching && isLoggedIn && firstBoardId" class="gap-1.5" as-child>
            <NuxtLink :to="`/board/${firstBoardId}/write`"><PenLineIcon class="size-4" /> {{ t("board.writePost") }}</NuxtLink>
          </Button>
        </div>

        <BbsPostTable v-if="posts.length" :posts="posts" :board-names="boardNames" />
        <p v-else class="border-y border-border px-2 py-14 text-center text-muted-foreground">{{ t("home.noPosts") }}</p>

        <Button v-if="!isLastPost && posts.length" variant="outline" class="mt-4 h-12 w-full gap-2 font-semibold" :disabled="loadingMore" @click="loadMore">
          <LoaderCircleIcon v-if="loadingMore" class="size-4 animate-spin" />
          {{ loadingMore ? t("common.loading") : t("home.loadMore") }}
        </Button>
        <p v-else-if="posts.length" class="nubo-meta py-6 text-center">{{ t("home.allPostsLoaded") }}</p>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { LoaderCircleIcon, PenLineIcon } from "lucide-vue-next"
import SpotlightSection from "~/components/board/SpotlightSection.vue"
import { useNuboHomeContext } from "~/providers/contexts/home"
import { SEARCH } from "~/types/board"
import BbsMenuScreen from "./components/BbsMenuScreen.vue"
import BbsPostTable from "./components/BbsPostTable.vue"

defineOptions({ name: "NuboBbsHome" })
// 소개를 얹는 변형 홈이 메뉴 화면의 제목을 바꿀 수 있다.
defineProps<{ menuTitle?: string }>()

const config = useRuntimeConfig()
const route = useRoute()
const { t } = useI18n()
const { isLastPost, isLoggedIn, keyword, loadMorePosts, menus, option, optionLabels, posts } = useNuboHomeContext()

const siteName = computed(() => String(config.public.title || "NUBO").split("|")[0]?.trim() || "NUBO")
const isSearching = computed(() => typeof route.params.keyword === "string" && route.params.keyword.length > 1)
const boards = computed(() => menus.value.flatMap((group) => group.boards))
const boardNames = computed(() => new Map(boards.value.map((board) => [board.id, recoverChars(board.name)])))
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
