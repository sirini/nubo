<template>
  <section class="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
    <header
      class="flex flex-col gap-5 border-b border-border/70 pb-7 md:flex-row md:items-end md:justify-between"
    >
      <div class="min-w-0 max-w-2xl">
        <p class="nubo-kicker">{{ isSearching ? "Search" : "Community" }}</p>
        <h1 class="nubo-page-title mt-2">
          {{ isSearching ? t("search.resultsTitle", { keyword }) : config.public.title }}
        </h1>
        <p class="mt-2.5 text-sm leading-6 text-muted-foreground">
          <template v-if="isSearching">
            {{ t("search.resultsSubtitle", { option: searchOptionLabel }) }}
          </template>
          <template v-else>
            {{ t("home.subtitle") }}
          </template>
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div
          class="inline-flex items-center rounded-md border border-border/80 bg-surface p-0.5"
          role="group"
          :aria-label="t('home.feedFilter')"
        >
          <button
            type="button"
            class="inline-flex h-7 items-center gap-1.5 rounded-sm px-2.5 text-xs font-medium transition-colors"
            :class="
              viewMode === 'all'
                ? 'bg-background text-foreground shadow-2xs'
                : 'text-muted-foreground hover:text-foreground'
            "
            :aria-pressed="viewMode === 'all'"
            @click="viewMode = 'all'"
          >
            {{ t("home.filterAll") }}
          </button>
          <button
            type="button"
            class="inline-flex h-7 items-center gap-1.5 rounded-sm px-2.5 text-xs font-medium transition-colors"
            :class="
              viewMode === 'media'
                ? 'bg-background text-foreground shadow-2xs'
                : 'text-muted-foreground hover:text-foreground'
            "
            :aria-pressed="viewMode === 'media'"
            @click="viewMode = 'media'"
          >
            <ImageIcon class="size-3.5" /> {{ t("home.filterPhotos") }}
          </button>
        </div>

        <Button
          variant="outline"
          size="icon"
          class="size-8"
          :aria-label="t('home.refresh')"
          :disabled="refreshing"
          @click="refresh"
        >
          <RefreshCwIcon class="size-3.5" :class="refreshing ? 'animate-spin' : ''" />
        </Button>

        <Button v-if="isLoggedIn && firstBoardId" size="sm" class="h-8 gap-1.5" as-child>
          <NuxtLink :to="`/board/${firstBoardId}/write`">
            <PlusIcon class="size-3.5" /> {{ t("home.newPost") }}
          </NuxtLink>
        </Button>
      </div>
    </header>

    <SpotlightSection v-if="!isSearching" class="mt-8" />

    <section
      v-if="!isSearching && viewMode === 'all' && featuredPhotos.length >= 3"
      class="border-b border-border/70 py-8"
      :aria-label="t('home.recentPhotos')"
    >
      <div class="mb-4 flex items-center justify-between">
        <p class="nubo-kicker">Featured Photography</p>
        <button
          type="button"
          class="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          @click="viewMode = 'media'"
        >
          {{ t("home.viewPhotosOnly") }}
        </button>
      </div>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <NuxtLink
          v-for="(photo, index) in featuredPhotos"
          :key="`featured-${photo.id}-${photo.uid}`"
          :to="`/board/${photo.id}/${photo.uid}`"
          class="group block overflow-hidden rounded-lg"
        >
          <div class="aspect-4/3 overflow-hidden rounded-lg bg-media">
            <img
              v-bind="coverImage(photo.cover, '(min-width: 640px) 24rem, 100vw')"
              :alt="recoverChars(photo.title)"
              :loading="index === 0 ? 'eager' : 'lazy'"
              class="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          </div>
          <div class="mt-2 flex items-center justify-between gap-2 px-0.5">
            <p class="truncate text-xs font-medium text-foreground group-hover:text-muted-foreground">
              {{ recoverChars(photo.title) }}
            </p>
            <span class="nubo-meta shrink-0">{{ recoverChars(photo.writer.name) }}</span>
            <UserMemo :user="photo.writer" />
          </div>
        </NuxtLink>
      </div>
    </section>

    <div class="mt-8 grid min-w-0 gap-10 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div class="min-w-0">
        <div v-if="visiblePosts.length" class="divide-y divide-border/70">
          <MinimalHomeCard
            v-for="post in visiblePosts"
            :key="`${post.id}-${post.uid}`"
            :post="post"
            :board-name="boardNames.get(post.id) || post.id"
          />
        </div>

        <div
          v-else
          class="rounded-xl border border-dashed border-border/80 bg-surface/50 px-5 py-16 text-center"
        >
          <InboxIcon class="mx-auto size-7 text-muted-foreground/50" />
          <p class="mt-3 text-sm font-medium text-foreground">
            {{ viewMode === "media" ? t("home.noMediaPosts") : t("home.noPosts") }}
          </p>
          <p class="mt-1 text-xs text-muted-foreground">
            {{ t("home.emptyFilterHint") }}
          </p>
        </div>

        <div class="mt-8">
          <Button
            v-if="!isLastPost"
            variant="outline"
            class="h-10 w-full gap-2 text-xs font-medium"
            :disabled="loadingMore"
            @click="loadMore"
          >
            <LoaderCircleIcon v-if="loadingMore" class="size-3.5 animate-spin" />
            <ArrowDownToLineIcon v-else class="size-3.5" />
            {{ loadingMore ? t("common.loading") : t("home.loadMore") }}
          </Button>
          <p
            v-else-if="posts.length"
            class="nubo-meta flex items-center justify-center gap-1.5 py-4 text-center"
          >
            <CheckCircle2Icon class="size-3.5" /> {{ t("home.allPostsLoaded") }}
          </p>
        </div>
      </div>

      <aside class="space-y-6 lg:border-l lg:border-border/70 lg:pl-7">
        <div v-for="(group, index) in menus" :key="index" class="space-y-1.5">
          <p class="nubo-kicker">{{ recoverChars(group.group) }}</p>
          <ul class="space-y-0.5">
            <li v-for="board in group.boards" :key="board.id">
              <NuxtLink
                :to="`/board/${board.id}/page/1`"
                class="flex items-center justify-between rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <span class="truncate">{{ recoverChars(board.name) }}</span>
                <ChevronRightIcon class="size-3.5 opacity-50" />
              </NuxtLink>
            </li>
          </ul>
        </div>

        <div class="border-t border-border/70 pt-5">
          <LegalLinks class="flex-col items-start gap-2 text-xs" />
        </div>
      </aside>
    </div>
  </section>
</template>

<script setup lang="ts">
import SpotlightSection from "~/components/board/SpotlightSection.vue"
import {
  ArrowDownToLineIcon,
  CheckCircle2Icon,
  ChevronRightIcon,
  ImageIcon,
  InboxIcon,
  LoaderCircleIcon,
  PlusIcon,
  RefreshCwIcon,
} from "lucide-vue-next"
import LegalLinks from "~/components/legal/LegalLinks.vue"
import { useNuboHomeContext } from "~/providers/contexts/home"
import { SEARCH } from "~/types/board"
import MinimalHomeCard from "./components/MinimalHomeCard.vue"

defineOptions({ name: "NuboMinimalHome" })

const config = useRuntimeConfig()
const route = useRoute()
const { t } = useI18n()
const {
  isLastPost,
  isLoggedIn,
  keyword,
  loadMorePosts,
  menus,
  option,
  optionLabels,
  posts,
  reloadPosts,
} = useNuboHomeContext()

const viewMode = ref<"all" | "media">("all")
const loadingMore = ref(false)
const refreshing = ref(false)

const isSearching = computed(
  () => route.params.keyword !== undefined && String(route.params.keyword).length > 1,
)
const boardNames = computed(
  () =>
    new Map(
      menus.value.flatMap((group) => group.boards.map((board) => [board.id, board.name] as const)),
    ),
)
const firstBoardId = computed(
  () => menus.value.flatMap((group) => group.boards)[0]?.id || posts.value[0]?.id || "",
)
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
const mediaPosts = computed(() => posts.value.filter((post) => Boolean(post.cover)))
const featuredPhotos = computed(() => mediaPosts.value.slice(0, 3))
const visiblePosts = computed(() => (viewMode.value === "media" ? mediaPosts.value : posts.value))

const refresh = async () => {
  refreshing.value = true
  try {
    await reloadPosts()
  } finally {
    refreshing.value = false
  }
}

const loadMore = async () => {
  loadingMore.value = true
  try {
    await loadMorePosts()
  } finally {
    loadingMore.value = false
  }
}
</script>
