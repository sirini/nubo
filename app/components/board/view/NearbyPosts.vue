<template>
  <section v-if="posts.length > 1" :aria-label="t('board.nearby')">
    <div class="mb-3 flex items-baseline justify-between gap-4">
      <h2 class="nubo-section-title truncate">{{ recoverChars(config.name) }}</h2>
      <NuxtLink :to="listUrl" class="shrink-0 text-sm text-muted-foreground hover:text-foreground hover:underline">{{ t("board.listView") }}</NuxtLink>
    </div>

    <ul v-if="photos" class="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-9">
      <li v-for="post in posts" :key="post.uid">
        <NuxtLink
          :to="postUrl(post.uid)"
          class="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          :aria-current="post.uid === view.post.uid ? 'page' : undefined"
          :title="recoverChars(post.title)"
        >
          <span class="flex aspect-square items-center justify-center overflow-hidden bg-media text-media-foreground" :class="post.uid === view.post.uid && 'outline-2 outline-offset-2 outline-foreground'">
            <img v-if="post.cover" v-bind="coverImage(post.cover, '(min-width: 1024px) 11vw, 33vw')" :alt="recoverChars(post.title)" loading="lazy" class="size-full object-cover" />
            <LockIcon v-else-if="post.status === STATUS.SECRET" class="size-4" :aria-label="t('board.secret')" />
            <span v-else class="line-clamp-3 px-2 text-center text-xs">{{ recoverChars(post.title) }}</span>
          </span>
        </NuxtLink>
      </li>
    </ul>

    <ul v-else class="divide-y divide-border/70 border-y border-border/70">
      <li v-for="(post, index) in posts" :key="post.uid">
        <NuxtLink
          :to="postUrl(post.uid)"
          class="flex items-baseline gap-3 px-2 py-2.5 text-sm hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          :class="index === current && 'bg-surface-subtle font-semibold'"
          :aria-current="index === current ? 'page' : undefined"
        >
          <span class="w-12 shrink-0 text-xs text-muted-foreground">{{ label(index) }}</span>
          <span class="flex min-w-0 flex-1 items-baseline gap-2">
            <LockIcon v-if="post.status === STATUS.SECRET" class="size-3.5 shrink-0 self-center text-muted-foreground" :aria-label="t('board.secret')" />
            <span class="truncate">{{ recoverChars(post.title) }}</span>
            <span v-if="post.comment > 0" class="shrink-0 text-xs font-bold tabular-nums text-primary" :aria-label="t('blockSkin.commentCount', { count: post.comment })">[{{ num(post.comment) }}]</span>
          </span>
          <span class="hidden max-w-32 shrink-0 truncate text-xs text-muted-foreground sm:block">{{ recoverChars(post.writer.name) }}</span>
          <time class="shrink-0 text-xs tabular-nums text-muted-foreground">{{ date(post.submitted) }}</time>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { LockIcon } from "lucide-vue-next"
import { useNuboViewContext } from "~/providers/contexts/view"
import { STATUS } from "~/types/board"

// 글 아래에 이어 보여 주는 앞뒤 글. 바로 위아래가 다음 글과 이전 글이다. photos면 사진으로 보여 준다.
defineProps<{ photos?: boolean }>()
const { t } = useI18n()
const route = useRoute()
const { config, listUrl, view } = useNuboViewContext()
const posts = computed(() => view.value.nearby ?? [])
const current = computed(() => posts.value.findIndex((post) => post.uid === view.value.post.uid))
const label = (index: number) => {
  if (current.value < 0) return ""
  if (index === current.value - 1) return t("board.newerPost")
  if (index === current.value) return t("board.currentPost")
  return index === current.value + 1 ? t("board.olderPost") : ""
}
const postUrl = (uid: number) => ({ path: `/board/${config.value.id}/${uid}`, query: route.query })
</script>
