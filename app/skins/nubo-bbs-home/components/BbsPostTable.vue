<template>
  <ul class="border-t-2 border-foreground">
    <li v-for="post in posts" :key="`${post.id}-${post.uid}`" class="border-b border-border">
      <NuxtLink
        :to="`/board/${post.id}/${post.uid}`"
        class="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-0.5 px-2 py-2.5 hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground focus-visible:outline-none sm:grid-cols-[8.5rem_1fr_9rem_6.5rem]"
      >
        <span class="order-2 truncate text-sm font-semibold text-primary sm:order-none">{{ boardNames.get(post.id) || post.id }}</span>
        <span class="order-1 col-span-2 flex min-w-0 items-baseline gap-2 sm:order-none sm:col-span-1">
          <span class="truncate font-medium">{{ recoverChars(post.title) }}</span>
          <span v-if="post.comment > 0" class="shrink-0 text-sm font-bold tabular-nums text-primary" :aria-label="t('blockSkin.commentCount', { count: post.comment })">[{{ post.comment }}]</span>
        </span>
        <span class="order-3 hidden truncate text-sm sm:order-none sm:block">{{ recoverChars(post.writer.name) }} <UserMemo :user="post.writer" /></span>
        <time class="order-3 text-right text-sm tabular-nums text-muted-foreground sm:order-none">{{ date(post.submitted) }}</time>
      </NuxtLink>
    </li>
  </ul>
</template>

<script setup lang="ts">
import type { HomePostItem } from "~/types/home"

defineProps<{ posts: HomePostItem[]; boardNames: Map<string, string> }>()
const { t } = useI18n()
</script>
