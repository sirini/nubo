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
          <Button v-if="isLoggedIn && canWrite" size="sm" class="h-8 gap-1.5" as-child>
            <NuxtLink :to="`/board/${config.id}/write`">
              <ImageUpIcon class="size-3.5" /> {{ t("board.uploadPhoto") }}
            </NuxtLink>
          </Button>
          <Button v-else-if="canWrite" variant="outline" size="sm" class="h-8 gap-1.5" as-child>
            <NuxtLink :to="`/auth/login?redirect=/board/${config.id}/page/${page}`">
              <LogInIcon class="size-3.5" /> {{ t("account.login") }}
            </NuxtLink>
          </Button>
        </div>
      </header>

      <BoardListChoices class="mb-6" />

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
            :to="postUrl(post.uid)"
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
                  <PostMarks only-new :post="post" />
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

      <BoardListFooter photos class="mt-14 border-t border-border/70 pt-8" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { Columns3Icon, ImageIcon, ImageUpIcon, LayoutGridIcon, LockIcon, LogInIcon, SettingsIcon } from "lucide-vue-next"
import BoardListChoices from "~/components/board/list/BoardListChoices.vue"
import BoardListFooter from "~/components/board/list/BoardListFooter.vue"
import PostMarks from "~/components/board/list/PostMarks.vue"
import { useNuboListContext } from "~/providers/contexts/list"
import { STATUS } from "~/types/board"

const { t } = useI18n()
const { canWrite, config, isAdmin, isLoggedIn, page, postUrl, posts } = useNuboListContext()
// 사진이 화면에서 차지하는 폭. 미리 받는 사진과 그리는 사진이 같아야 하므로 함께 쓴다.
const PHOTO_SIZES = "(min-width: 1280px) 18rem, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
usePriorityImage(() => posts.value.slice(0, 2).map((post) => coverImage(post.cover, PHOTO_SIZES)))

const layoutMode = ref<"grid" | "masonry">("grid")

</script>
