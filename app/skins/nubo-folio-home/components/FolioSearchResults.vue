<template>
  <div>
    <div
      v-if="posts.length > 0"
      class="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4"
    >
      <article v-for="post in posts" :key="`${post.id}-${post.uid}`" class="group min-w-0">
        <NuxtLink :to="`/board/${post.id}/${post.uid}`" class="block">
          <div class="aspect-4/3 overflow-hidden rounded-lg bg-media">
            <img
              v-if="post.cover"
              v-bind="coverImage(post.cover, '(min-width: 1024px) 20rem, (min-width: 640px) 50vw, 100vw')"
              :alt="recoverChars(post.title)"
              loading="lazy"
              class="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
            />
            <div
              v-else
              class="flex size-full items-center justify-center px-4 text-center text-xs leading-5 text-media-foreground/60"
            >
              <span class="line-clamp-4">{{ recoverChars(stripTags(post.content)) }}</span>
            </div>
          </div>

          <div class="mt-2.5 px-0.5">
            <h3
              class="truncate text-sm font-medium text-foreground transition-colors group-hover:text-muted-foreground"
            >
              {{ recoverChars(post.title) }}
            </h3>
            <p class="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
              {{ recoverChars(stripTags(post.content.slice(0, 200))) }}
            </p>
            <div class="nubo-meta mt-2 flex items-center justify-between gap-2 tabular-nums">
              <span class="flex items-center gap-2.5">
                <span class="inline-flex items-center gap-1">
                  <HeartIcon
                    class="size-3"
                    :class="post.liked ? 'fill-current text-foreground' : ''"
                  />
                  {{ num(post.like) }}
                </span>
                <span class="inline-flex items-center gap-1">
                  <MessageCircleIcon class="size-3" /> {{ num(post.comment) }}
                </span>
                <span class="inline-flex items-center gap-1">
                  <EyeIcon class="size-3" /> {{ num(post.hit) }}
                </span>
              </span>
              <time class="shrink-0">{{ date(post.submitted) }}</time>
            </div>
          </div>
        </NuxtLink>
      </article>
    </div>

    <div
      v-else
      class="rounded-xl border border-dashed border-border/80 bg-surface/50 px-5 py-16 text-center"
    >
      <SearchIcon class="mx-auto size-7 text-muted-foreground/50" />
      <p class="mt-3 text-sm font-medium text-foreground">{{ t("search.noResults") }}</p>
      <p class="mt-1 text-xs text-muted-foreground">{{ t("search.noResultsHint") }}</p>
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
        v-else-if="posts.length > 0"
        class="nubo-meta flex items-center justify-center gap-1.5 py-4 text-center"
      >
        <CheckCircle2Icon class="size-3.5" /> {{ t("search.allLoaded") }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ArrowDownToLineIcon,
  CheckCircle2Icon,
  EyeIcon,
  HeartIcon,
  LoaderCircleIcon,
  MessageCircleIcon,
  SearchIcon,
} from "lucide-vue-next"
import { useNuboHomeContext } from "~/providers/contexts/home"

const { t } = useI18n()
const { isLastPost, posts, loadMorePosts } = useNuboHomeContext()
const loadingMore = ref(false)

const loadMore = async () => {
  if (loadingMore.value || isLastPost.value) return
  loadingMore.value = true
  try {
    await loadMorePosts()
  } finally {
    loadingMore.value = false
  }
}
</script>
