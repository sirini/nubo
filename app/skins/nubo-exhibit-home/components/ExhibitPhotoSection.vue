<template>
  <section class="mt-20 sm:mt-28" :aria-labelledby="headingId">
    <div class="mb-8 flex items-end justify-between gap-4">
      <div class="min-w-0">
        <h2
          :id="headingId"
          class="text-3xl font-medium tracking-[-0.02em] sm:text-4xl"
          style="font-family: var(--font-display, inherit)"
        >
          {{ recoverChars(section.config.name) }}
        </h2>
        <p v-if="section.config.info" class="mt-2 text-muted-foreground">
          {{ recoverChars(section.config.info) }}
        </p>
      </div>
      <NuxtLink
        :to="`/board/${section.config.id}/page/1`"
        class="shrink-0 underline underline-offset-[6px] hover:decoration-2"
      >
        {{ t("home.allPhotos") }}
      </NuxtLink>
    </div>

    <GalleryPhotoRows v-if="posts.length" v-slot="{ item, onLoad }" :items="posts" :row-height="260">
      <NuxtLink
        :to="`/board/${item.id}/${item.uid}`"
        class="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      >
        <img
          v-bind="coverImage(item.cover, '(min-width: 640px) 30rem, 100vw')"
          :alt="recoverChars(item.title)"
          :data-photo-uid="item.uid"
          loading="lazy"
          class="bg-media"
          @load="onLoad"
        />
        <span class="mt-2.5 flex items-baseline justify-between gap-3">
          <span class="min-w-0">
            <span class="block truncate font-medium group-hover:underline">{{ recoverChars(item.title) }}</span>
            <span class="block truncate text-sm text-muted-foreground">{{ recoverChars(item.writer.name) }} <UserMemo :user="item.writer" /></span>
          </span>
          <ExhibitLikes :count="item.like" />
        </span>
      </NuxtLink>
    </GalleryPhotoRows>
    <p v-else class="py-12 text-muted-foreground">{{ t("gallery.noPhotos") }}</p>
  </section>
</template>

<script setup lang="ts">
import GalleryPhotoRows from "~/components/gallery/PhotoRows.vue"
import type { HomePostItem, HomePostResult } from "~/types/home"
import ExhibitLikes from "./ExhibitLikes.vue"

const props = defineProps<{ section: HomePostResult; posts: HomePostItem[] }>()
const { t } = useI18n()
const headingId = computed(() => `exhibit-${props.section.config.id}`)
</script>
