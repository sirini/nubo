<template>
  <section :aria-labelledby="headingId">
    <div class="mb-6 flex items-end justify-between gap-4">
      <div class="min-w-0">
        <h2 :id="headingId" class="folio-serif text-2xl sm:text-3xl">{{ recoverChars(section.config.name) }}</h2>
        <p v-if="section.config.info" class="mt-1.5 text-muted-foreground">{{ recoverChars(section.config.info) }}</p>
      </div>
      <NuxtLink :to="`/board/${section.config.id}/page/1`" class="shrink-0 underline underline-offset-[6px] hover:decoration-2">
        {{ t("home.allPhotos") }}
      </NuxtLink>
    </div>

    <GalleryPhotoRows v-if="posts.length" v-slot="{ item, onLoad }" :items="posts" :row-height="230">
      <NuxtLink :to="`/board/${item.id}/${item.uid}`" class="group block focus-visible:outline-none">
        <span class="folio-frame">
          <img
            v-bind="coverImage(item.cover, '(min-width: 640px) 30rem, 100vw')"
            :alt="recoverChars(item.title)"
            :data-photo-uid="item.uid"
            loading="lazy"
            class="bg-media group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-ring"
            @load="onLoad"
          />
        </span>
        <span class="mt-2 flex items-baseline justify-between gap-3">
          <span class="min-w-0">
            <span class="block truncate font-medium group-hover:underline group-hover:underline-offset-4">{{ recoverChars(item.title) }}</span>
            <span class="block truncate text-sm text-muted-foreground">{{ recoverChars(item.writer.name) }} <UserMemo :user="item.writer" /></span>
          </span>
          <FolioLikes :count="item.like" />
        </span>
      </NuxtLink>
    </GalleryPhotoRows>
    <p v-else class="py-12 text-muted-foreground">{{ t("gallery.noPhotos") }}</p>
  </section>
</template>

<script setup lang="ts">
import GalleryPhotoRows from "~/components/gallery/PhotoRows.vue"
import type { HomePostItem, HomePostResult } from "~/types/home"
import FolioLikes from "./FolioLikes.vue"

const props = defineProps<{ section: HomePostResult; posts: HomePostItem[] }>()
const { t } = useI18n()
const headingId = computed(() => `folio-${props.section.config.id}`)
</script>
