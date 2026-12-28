<template>
  <section :aria-labelledby="headingId">
    <div class="mb-5 flex items-end justify-between gap-4">
      <h2 :id="headingId" class="folio-serif text-2xl sm:text-3xl">{{ title }}</h2>
      <div class="hidden gap-1 sm:flex">
        <Button variant="ghost" size="icon" class="size-8" :aria-label="t('folioSkin.scrollPrev')" @click="scroll(-1)"><ChevronLeftIcon class="size-4" /></Button>
        <Button variant="ghost" size="icon" class="size-8" :aria-label="t('folioSkin.scrollNext')" @click="scroll(1)"><ChevronRightIcon class="size-4" /></Button>
      </div>
    </div>

    <!-- 사진가가 순서를 지어 늘어놓듯 높이를 맞춰 옆으로 잇는다 -->
    <ul ref="strip" class="sequence flex snap-x gap-3 overflow-x-auto pb-4 sm:gap-4" tabindex="0" :aria-label="title">
      <li v-for="post in posts" :key="`${post.id}-${post.uid}`" class="shrink-0 snap-start">
        <NuxtLink :to="`/board/${post.id}/${post.uid}`" class="group block focus-visible:outline-none">
          <span class="folio-frame">
            <img
              v-bind="coverImage(post.cover, '(min-width: 640px) 30rem, 100vw')"
              :alt="recoverChars(post.title)"
              loading="lazy"
              class="h-[36dvh] max-h-[26rem] min-h-52 w-auto max-w-[86vw] bg-media object-cover group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-ring"
            />
          </span>
          <span class="mt-2.5 flex w-0 min-w-full items-baseline justify-between gap-3">
            <span class="min-w-0">
              <span class="block truncate font-medium group-hover:underline group-hover:underline-offset-4">{{ recoverChars(post.title) }}</span>
              <span class="block truncate text-sm text-muted-foreground">{{ recoverChars(post.writer.name) }} <UserMemo :user="post.writer" /></span>
            </span>
            <FolioLikes :count="post.like" />
          </span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-vue-next"
import type { HomePostItem } from "~/types/home"
import FolioLikes from "./FolioLikes.vue"

defineProps<{ title: string; posts: HomePostItem[] }>()
const { t } = useI18n()
const headingId = useId()
const strip = ref<HTMLElement | null>(null)
const scroll = (direction: number) => {
  const element = strip.value
  if (!element) return
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  element.scrollBy({ left: direction * element.clientWidth * 0.8, behavior: reduced ? "auto" : "smooth" })
}
</script>

<style scoped>
.sequence {
  scrollbar-width: thin;
  scrollbar-color: var(--input) transparent;
}
.sequence:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 4px;
}
</style>
