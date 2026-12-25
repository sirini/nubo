<template>
  <section
    class="grid grid-cols-1 gap-6 lg:min-h-[calc(100dvh-9rem)] lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-10"
    :aria-label="t('exhibitSkin.heroLabel')"
  >
    <NuxtLink
      :to="`/board/${post.id}/${post.uid}`"
      class="flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-8 focus-visible:ring-offset-background"
    >
      <img
        :src="source"
        :alt="recoverChars(post.title)"
        fetchpriority="high"
        class="max-h-[78dvh] max-w-full object-contain shadow-[0_2px_3px_rgb(0_0_0/0.28),0_18px_36px_-14px_rgb(0_0_0/0.4)]"
        @error="source = post.cover"
      />
    </NuxtLink>

    <!-- 작품 설명표 -->
    <div
      class="w-full self-end bg-(--placard,var(--card)) p-6 text-(--placard-foreground,var(--card-foreground)) shadow-[0_1px_2px_rgb(0_0_0/0.3)] sm:max-w-sm lg:mb-[6dvh]"
    >
      <h2
        class="text-2xl font-medium leading-snug tracking-[-0.02em]"
        style="font-family: var(--font-display, inherit)"
      >
        <NuxtLink :to="`/board/${post.id}/${post.uid}`" class="hover:underline">
          {{ recoverChars(post.title) }}
        </NuxtLink>
      </h2>
      <p class="mt-2 text-base">
        <NuxtLink :to="`/user/${post.writer.uid}`" class="font-semibold hover:underline">
          {{ recoverChars(post.writer.name) }}
        </NuxtLink>
        <UserMemo :user="post.writer" />
      </p>
      <p
        v-if="note"
        class="mt-4 line-clamp-4 text-sm leading-6 text-(--placard-muted,var(--muted-foreground))"
      >
        {{ note }}
      </p>
      <dl
        v-if="camera || shooting.length"
        class="mt-4 space-y-0.5 text-sm tabular-nums text-(--placard-muted,var(--muted-foreground))"
      >
        <div v-if="camera">
          <dt class="sr-only">{{ t("exhibitSkin.camera") }}</dt>
          <dd>{{ camera }}</dd>
        </div>
        <div v-if="shooting.length">
          <dt class="sr-only">{{ t("exhibitSkin.shooting") }}</dt>
          <dd class="flex flex-wrap gap-x-3">
            <span v-for="value in shooting" :key="value">{{ value }}</span>
          </dd>
        </div>
      </dl>
      <div class="mt-5 flex items-center justify-between gap-4">
        <time class="text-sm tabular-nums text-(--placard-muted,var(--muted-foreground))">{{
          date(post.submitted)
        }}</time>
        <ExhibitLikes :count="post.like" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { BoardExif } from "~/types/board"
import type { HomePostItem } from "~/types/home"
import ExhibitLikes from "./ExhibitLikes.vue"

const props = defineProps<{ post: HomePostItem; exif: BoardExif | null }>()
const { t } = useI18n()

const source = ref(getPreviewImage(props.post.cover))
const note = computed(() => recoverChars(stripTags(props.post.content)).trim())
const camera = computed(() => formatCamera(props.exif))
const shooting = computed(() => formatShooting(props.exif))
</script>
