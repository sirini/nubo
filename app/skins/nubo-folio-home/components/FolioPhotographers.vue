<template>
  <section v-if="people.length > 1" aria-labelledby="folio-photographers">
    <h2 id="folio-photographers" class="folio-serif mb-5 text-2xl sm:text-3xl">{{ t("folioSkin.photographersTitle") }}</h2>
    <ul class="grid gap-x-10 border-t border-border sm:grid-cols-2 xl:grid-cols-3">
      <li v-for="person in people" :key="person.uid" class="border-b border-border">
        <NuxtLink :to="`/user/${person.uid}`" class="group flex items-center gap-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
          <span class="min-w-0 flex-1">
            <span class="block truncate text-lg font-medium group-hover:underline group-hover:underline-offset-4">{{ person.name }}</span>
            <span class="folio-engrave block text-sm text-muted-foreground">{{ t("folioSkin.recentCount", { count: person.photos.length }) }}</span>
          </span>
          <span class="flex shrink-0 gap-1" aria-hidden="true">
            <img v-for="photo in person.photos.slice(0, 3)" :key="photo.uid" v-bind="coverImage(photo.cover, '3.5rem')" alt="" loading="lazy" class="size-14 bg-media object-cover" />
          </span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import type { HomePostItem } from "~/types/home"

const MAX_PEOPLE = 9

const props = defineProps<{ posts: HomePostItem[] }>()
const { t } = useI18n()

// 첫 화면에 불러온 사진을 올린 사람별로 묶는다. 많이 올린 사람이 먼저다.
const people = computed(() => {
  const groups = new Map<number, { uid: number; name: string; photos: HomePostItem[] }>()
  for (const post of props.posts) {
    const group = groups.get(post.writer.uid) ?? { uid: post.writer.uid, name: recoverChars(post.writer.name), photos: [] }
    group.photos.push(post)
    groups.set(post.writer.uid, group)
  }
  return [...groups.values()].sort((a, b) => b.photos.length - a.photos.length).slice(0, MAX_PEOPLE)
})
</script>
