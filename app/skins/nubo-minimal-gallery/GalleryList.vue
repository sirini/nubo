<template>
  <section class="mx-auto px-4 py-8 sm:px-6 sm:py-12">
    <div class="mx-auto" :style="`max-width: ${Math.max(config.width, 1200)}px`">
      <header
        class="mb-8 flex flex-col gap-5 border-b border-border/70 pb-7 md:flex-row md:items-end md:justify-between"
      >
        <div class="min-w-0 max-w-2xl">
          <p class="nubo-kicker">Photography</p>
          <h1 class="nubo-page-title mt-2">
            {{ recoverChars(config.name) }}
          </h1>
          <p v-if="config.info" class="mt-2.5 text-sm leading-6 text-muted-foreground">
            {{ recoverChars(config.info) }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <div
            class="inline-flex items-center rounded-md border border-border/80 bg-surface p-0.5"
            role="group"
            :aria-label="t('gallery.viewMode')"
          >
            <button
              type="button"
              class="inline-flex h-7 items-center gap-1.5 rounded-sm px-2.5 text-xs font-medium transition-colors"
              :class="
                layoutMode === 'grid'
                  ? 'bg-background text-foreground shadow-2xs'
                  : 'text-muted-foreground hover:text-foreground'
              "
              :aria-pressed="layoutMode === 'grid'"
              @click="layoutMode = 'grid'"
            >
              <LayoutGridIcon class="size-3.5" />
              <span>{{ t("gallery.grid") }}</span>
            </button>
            <button
              type="button"
              class="inline-flex h-7 items-center gap-1.5 rounded-sm px-2.5 text-xs font-medium transition-colors"
              :class="
                layoutMode === 'masonry'
                  ? 'bg-background text-foreground shadow-2xs'
                  : 'text-muted-foreground hover:text-foreground'
              "
              :aria-pressed="layoutMode === 'masonry'"
              @click="layoutMode = 'masonry'"
            >
              <Columns3Icon class="size-3.5" />
              <span>{{ t("gallery.originalRatio") }}</span>
            </button>
          </div>

          <Button v-if="isAdmin" variant="outline" size="icon" class="size-8" as-child>
            <NuxtLink :to="`/admin/board/${config.id}`" :aria-label="t('board.manage')">
              <SettingsIcon class="size-4" />
            </NuxtLink>
          </Button>
          <Button v-if="isLoggedIn" size="sm" class="h-8 gap-1.5" as-child>
            <NuxtLink :to="`/board/${config.id}/write`">
              <ImageUpIcon class="size-3.5" /> {{ t("board.uploadPhoto") }}
            </NuxtLink>
          </Button>
          <Button v-else variant="outline" size="sm" class="h-8 gap-1.5" as-child>
            <NuxtLink :to="`/auth/login?redirect=/board/${config.id}/page/${page}`">
              <LogInIcon class="size-3.5" /> {{ t("account.login") }}
            </NuxtLink>
          </Button>
        </div>
      </header>

      <div
        v-if="posts.length"
        :class="
          layoutMode === 'grid'
            ? 'grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
            : 'columns-1 gap-5 sm:columns-2 lg:columns-3 xl:columns-4'
        "
      >
        <article
          v-for="(post, index) in posts"
          :key="post.uid"
          class="group"
          :class="layoutMode === 'masonry' ? 'mb-7 break-inside-avoid' : ''"
        >
          <NuxtLink
            :to="`/board/${config.id}/${post.uid}?page=${useRoute().params.page || 1}`"
            class="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background rounded-lg"
          >
            <div
              class="relative overflow-hidden rounded-lg bg-media"
              :class="layoutMode === 'grid' ? 'aspect-4/3' : ''"
            >
              <img
                v-if="post.cover"
                v-bind="coverImage(post.cover, PHOTO_SIZES)"
                :alt="recoverChars(post.title)"
                :loading="index < 4 ? 'eager' : 'lazy'"
                :fetchpriority="index < 2 ? 'high' : undefined"
                class="w-full transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                :class="layoutMode === 'grid' ? 'h-full object-cover' : 'h-auto'"
              />
              <div
                v-else
                class="flex aspect-4/3 items-center justify-center text-xs text-media-foreground/50"
              >
                {{ t("gallery.noImage") }}
              </div>

              <span
                v-if="post.status === STATUS.SECRET"
                class="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded bg-black/65 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs"
              >
                <LockIcon class="size-3" /> {{ t("board.secret") }}
              </span>
            </div>

            <div class="mt-2.5 flex items-start justify-between gap-3 px-0.5">
              <div class="min-w-0">
                <h2
                  class="truncate text-sm font-medium tracking-[-0.015em] text-foreground transition-colors group-hover:text-muted-foreground"
                >
                  {{ recoverChars(post.title) }}
                </h2>
                <p class="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <span class="truncate">{{ recoverChars(post.writer.name) }}</span>
                  <UserMemo :user="post.writer" />
                  <UserInlineBadges :badges="post.writer.badges" />
                </p>
              </div>
              <span class="nubo-meta shrink-0 pt-0.5">
                <ReactionSummary :state="{ reactions: post.reactions, myReaction: post.myReaction }" />
              </span>
            </div>
          </NuxtLink>
        </article>
      </div>

      <div
        v-else
        class="rounded-xl border border-dashed border-border/80 bg-surface/50 py-24 text-center"
      >
        <ImageIcon class="mx-auto size-7 text-muted-foreground/50" />
        <p class="mt-3 text-sm text-muted-foreground">{{ t("gallery.noPhotos") }}</p>
      </div>

      <footer
        class="mt-14 flex flex-col items-center justify-between gap-6 border-t border-border/70 pt-8 sm:flex-row"
      >
        <div class="flex items-center gap-2">
          <Button variant="outline" size="sm" class="h-8 gap-1" :disabled="page <= 1" as-child>
            <NuxtLink :to="setPagingUrl(Math.max(1, page - 1))">
              <ChevronLeftIcon class="size-4" /> {{ t("board.prevPage") }}
            </NuxtLink>
          </Button>
          <span class="nubo-meta min-w-16 text-center">{{ page }} / {{ pageCount }}</span>
          <Button
            variant="outline"
            size="sm"
            class="h-8 gap-1"
            :disabled="page >= pageCount"
            as-child
          >
            <NuxtLink :to="setPagingUrl(Math.min(pageCount, page + 1))">
              {{ t("board.nextPage") }} <ChevronRightIcon class="size-4" />
            </NuxtLink>
          </Button>
        </div>

        <form class="flex w-full max-w-md items-center gap-2" @submit.prevent="searchPost">
          <CommonVSelect
            v-model="option"
            :options="searchOptions"
            :placeholder="t('board.searchCriteria')"
            class="w-28 shrink-0"
          />
          <Input
            v-model="keyword"
            type="search"
            :aria-label="t('board.searchAriaGallery')"
            :placeholder="t('board.searchGalleryPlaceholder')"
            class="h-9"
          />
          <Button type="submit" variant="outline" size="icon" class="size-9 shrink-0" :aria-label="t('common.search')">
            <SearchIcon class="size-4" />
          </Button>
        </form>
      </footer>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  Columns3Icon,
  ImageIcon,
  ImageUpIcon,
  LayoutGridIcon,
  LockIcon,
  LogInIcon,
  SearchIcon,
  SettingsIcon,
} from "lucide-vue-next"
import { useNuboListContext } from "~/providers/contexts/list"
import { SEARCH, STATUS } from "~/types/board"

const { t } = useI18n()
const { config, isAdmin, isLoggedIn, keyword, option, page, posts, searchPost, setPagingUrl, totalPostCount } =
  useNuboListContext()
// 사진이 화면에서 차지하는 폭. 미리 받는 사진과 그리는 사진이 같아야 하므로 함께 쓴다.
const PHOTO_SIZES = "(min-width: 1280px) 18rem, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
usePriorityImage(() => posts.value.slice(0, 2).map((post) => coverImage(post.cover, PHOTO_SIZES)))
const pageCount = computed(() =>
  Math.max(1, Math.ceil(totalPostCount.value / Math.max(1, config.value.rowCount))),
)

const layoutMode = ref<"grid" | "masonry">("grid")

const searchOptions = computed(() => [
  { label: t("search.optionTitle"), value: SEARCH.TITLE },
  { label: t("search.optionWriter"), value: SEARCH.WRITER },
  { label: t("search.optionTag"), value: SEARCH.TAG },
  { label: t("search.optionImage"), value: SEARCH.IMAGEDESC },
])
</script>
