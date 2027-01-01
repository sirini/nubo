<template>
  <!-- 같은 블로그에서 태그가 겹치는 글. 태그가 없거나 겹치는 글이 없으면 나오지 않는다. -->
  <section v-if="posts.length">
    <h2 class="nubo-section-title">{{ t("board.similarPosts") }}</h2>
    <ul class="mt-4 grid gap-4 sm:grid-cols-3">
      <li v-for="post in posts" :key="post.uid">
        <NuxtLink :to="`/board/${view.config.id}/${post.uid}`" class="group flex gap-3 sm:block">
          <img v-if="post.cover" v-bind="coverImage(post.cover, '(min-width: 640px) 240px, 96px')" alt="" loading="lazy" class="aspect-4/3 w-24 shrink-0 rounded-lg bg-media object-cover sm:w-full" />
          <span class="min-w-0 sm:mt-2 sm:block">
            <span class="line-clamp-2 text-sm font-medium leading-6 group-hover:underline">{{ recoverChars(post.title) }}</span>
            <span class="nubo-meta mt-0.5 block">{{ date(post.submitted) }}</span>
          </span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { useNuboViewContext } from "~/providers/contexts/view"

const { t } = useI18n()
const { view } = useNuboViewContext()
const posts = computed(() => view.value.similar ?? [])
</script>
