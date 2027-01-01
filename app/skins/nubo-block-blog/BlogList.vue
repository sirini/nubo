<template>
  <section class="mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-8">
    <div class="overflow-hidden rounded-lg">
      <header
        class="flex flex-col gap-6 bg-(--board,var(--primary)) px-6 pb-7 pt-10 text-(--board-on,var(--primary-foreground)) sm:px-8 sm:pt-14 md:flex-row md:items-end md:justify-between"
      >
        <div class="min-w-0">
          <h1
            class="text-4xl leading-tight tracking-[-0.02em] sm:text-5xl"
            style="font-family: var(--font-display, inherit); font-weight: 600"
          >
            {{ recoverChars(config.name) }}
          </h1>
          <p v-if="config.info" class="mt-2.5 max-w-[40em] text-base leading-6">
            {{ recoverChars(config.info) }}
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <Button
            v-if="isAdmin"
            variant="ghost"
            size="icon"
            class="text-current hover:bg-black/15 hover:text-current"
            as-child
          >
            <NuxtLink :to="`/admin/board/${config.id}`" :aria-label="t('board.manageBlog')">
              <SettingsIcon class="size-4" />
            </NuxtLink>
          </Button>
          <Button v-if="canWrite" variant="secondary" class="gap-1.5 bg-card font-semibold text-foreground hover:bg-accent" as-child>
            <NuxtLink :to="writeUrl">
              <PenLineIcon class="size-4" /> {{ t("board.writePost") }}
            </NuxtLink>
          </Button>
        </div>
      </header>

      <BoardListChoices class="bg-card px-3 pb-1 pt-3 sm:px-6" />

      <!-- 가장 최근 글은 표지와 색면이 한 덩어리로 이어진다 -->
      <article
        v-if="featuredPost"
        class="grid grid-cols-1 bg-card"
        :class="featuredPost.cover ? 'md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]' : ''"
      >
        <NuxtLink
          v-if="featuredPost.cover"
          :to="postUrl(featuredPost.uid)"
          class="block bg-media"
          tabindex="-1"
          aria-hidden="true"
        >
          <img
            v-bind="coverImage(featuredPost.cover, '(min-width: 768px) 40rem, 100vw')"
            alt=""
            class="aspect-4/3 size-full object-cover"
          />
        </NuxtLink>
        <div class="flex min-w-0 flex-col justify-end gap-4 p-6 sm:p-9">
          <h2 class="text-2xl font-bold leading-snug tracking-[-0.03em] sm:text-4xl sm:leading-[1.2]">
            <NuxtLink :to="postUrl(featuredPost.uid)" class="hover:underline">
              {{ recoverChars(featuredPost.title) }}
            </NuxtLink>
            <PostMarks only-new :post="featuredPost" class="ml-2 align-middle" />
          </h2>
          <p class="line-clamp-3 text-base leading-7 text-muted-foreground">
            {{ excerpt(featuredPost) }}
          </p>
          <div class="nubo-meta flex flex-wrap items-center gap-x-4 gap-y-2">
            <time>{{ date(featuredPost.submitted) }}</time>
            <span>{{ t("board.readingTime", { min: getReadingTime(featuredPost.content) }) }}</span>
            <span v-if="featuredPost.comment">{{ t("blockSkin.commentCount", { count: featuredPost.comment }) }}</span>
          </div>
        </div>
      </article>
    </div>

    <section v-if="notices.length" class="mt-3 space-y-2" :aria-label="t('board.noticePosts')">
      <NuxtLink
        v-for="notice in notices"
        :key="notice.uid"
        :to="postUrl(notice.uid)"
        class="flex items-center gap-3 rounded-lg bg-card px-5 py-3.5 text-sm transition-colors hover:bg-accent/60"
      >
        <MegaphoneIcon class="size-3.5 shrink-0 text-muted-foreground" />
        <span class="truncate font-medium text-foreground">{{ recoverChars(notice.title) }}</span>
        <span class="nubo-meta ml-auto shrink-0">{{ date(notice.submitted) }}</span>
      </NuxtLink>
    </section>

    <section
      v-if="remainingPosts.length"
      class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
      :aria-label="t('board.postList')"
    >
      <article
        v-for="post in remainingPosts"
        :key="post.uid"
        class="group relative flex min-w-0 flex-col overflow-hidden rounded-lg bg-card"
      >
        <img
          v-if="post.cover"
          v-bind="coverImage(post.cover, '(min-width: 1024px) 23rem, (min-width: 640px) 50vw, 100vw')"
          alt=""
          loading="lazy"
          class="aspect-16/10 w-full bg-media object-cover"
        />
        <div class="flex flex-1 flex-col p-5 sm:p-6">
          <h2
            class="font-bold leading-snug tracking-[-0.02em]"
            :class="post.cover ? 'text-lg' : 'text-2xl text-(--board-text,var(--foreground))'"
          >
            <NuxtLink
              :to="postUrl(post.uid)"
              class="after:absolute after:inset-0 group-hover:underline focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring"
            >
              {{ recoverChars(post.title) }}
            </NuxtLink>
            <PostMarks only-new :post="post" class="ml-2 align-middle" />
          </h2>
          <p
            class="mt-2 text-sm leading-6 text-muted-foreground"
            :class="post.cover ? 'line-clamp-2' : 'line-clamp-6'"
          >
            {{ excerpt(post) }}
          </p>
          <div class="nubo-meta mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-5">
            <time>{{ date(post.submitted) }}</time>
            <span>{{ t("board.readingTime", { min: getReadingTime(post.content) }) }}</span>
            <span v-if="post.comment">{{ t("blockSkin.commentCount", { count: post.comment }) }}</span>
          </div>
        </div>
      </article>
    </section>

    <div
      v-else-if="!featuredPost"
      class="mt-10 rounded-xl border border-dashed border-border/80 bg-surface/50 py-20 text-center"
    >
      <BookOpenIcon class="mx-auto size-7 text-muted-foreground/50" />
      <p class="mt-3 text-sm text-muted-foreground">{{ t("board.noBlogPosts") }}</p>
    </div>

    <BoardListFooter class="mt-12 border-t border-border/70 pt-8" />
  </section>
</template>

<script setup lang="ts">
import type { BoardListItem } from "~/types/board"
import { BookOpenIcon, MegaphoneIcon, PenLineIcon, SettingsIcon } from "lucide-vue-next"
import BoardListChoices from "~/components/board/list/BoardListChoices.vue"
import BoardListFooter from "~/components/board/list/BoardListFooter.vue"
import PostMarks from "~/components/board/list/PostMarks.vue"
import { useNuboListContext } from "~/providers/contexts/list"

const { t } = useI18n()
const { canWrite, config, isAdmin, isLoggedIn, notices, page, postUrl, posts } = useNuboListContext()
const writeUrl = computed(() => {
  const target = `/board/${config.value.id}/write`
  return isLoggedIn.value ? target : `/auth/login?redirect=${target}`
})

const featuredPost = computed(() => (page.value === 1 ? posts.value[0] : undefined))
const remainingPosts = computed(() => (page.value === 1 ? posts.value.slice(1) : posts.value))
const excerpt = (post: BoardListItem) => recoverChars(post.summary || stripTags(post.content)).trim()

</script>
