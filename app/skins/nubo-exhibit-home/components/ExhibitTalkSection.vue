<template>
  <section class="min-w-0" :aria-labelledby="headingId">
    <div class="mb-3 flex items-end justify-between gap-4">
      <h2
        :id="headingId"
        class="truncate text-2xl font-medium tracking-[-0.02em]"
        style="font-family: var(--font-display, inherit)"
      >
        {{ recoverChars(section.config.name) }}
      </h2>
      <NuxtLink
        :to="`/board/${section.config.id}/page/1`"
        class="shrink-0 text-sm underline underline-offset-[6px] hover:decoration-2"
      >
        {{ t("home.viewAll") }}
      </NuxtLink>
    </div>
    <ul v-if="section.items.length">
      <li v-for="post in section.items" :key="post.uid">
        <NuxtLink
          :to="`/board/${post.id}/${post.uid}`"
          class="group flex items-center gap-4 border-t border-border py-3.5"
        >
          <span class="min-w-0 flex-1">
            <span class="line-clamp-2 leading-snug group-hover:underline">{{ recoverChars(post.title) }}</span>
            <span class="nubo-meta mt-1 flex gap-3">
              <span class="truncate">{{ recoverChars(post.writer.name) }}</span>
              <UserMemo :user="post.writer" />
              <time class="shrink-0">{{ date(post.submitted) }}</time>
              <span v-if="post.comment" class="shrink-0">{{ t("blockSkin.commentCount", { count: post.comment }) }}</span>
            </span>
          </span>
          <img
            v-if="post.cover"
            v-bind="coverImage(post.cover, '6rem')"
            alt=""
            loading="lazy"
            class="aspect-3/2 w-24 shrink-0 bg-media object-cover"
          />
        </NuxtLink>
      </li>
    </ul>
    <p v-else class="border-t border-border py-8 text-sm text-muted-foreground">{{ t("home.noPostsYet") }}</p>
  </section>
</template>

<script setup lang="ts">
import type { HomePostResult } from "~/types/home"

const props = defineProps<{ section: HomePostResult }>()
const { t } = useI18n()
const headingId = computed(() => `exhibit-${props.section.config.id}`)
</script>
