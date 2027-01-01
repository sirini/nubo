<template>
  <section class="mx-auto px-4 py-6 sm:px-8">
    <div class="mx-auto" :style="`max-width: ${Math.max(config.width, 1472)}px`">
      <header class="mb-10 flex flex-col gap-5 pt-4 md:flex-row md:items-end md:justify-between">
        <div class="min-w-0">
          <h1
            class="text-4xl font-medium tracking-[-0.02em] sm:text-5xl"
            style="font-family: var(--font-display, inherit)"
          >
            {{ recoverChars(config.name) }}
          </h1>
          <p v-if="config.info" class="mt-2.5 text-muted-foreground">{{ recoverChars(config.info) }}</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <Button v-if="isAdmin" variant="ghost" size="icon" as-child>
            <NuxtLink :to="`/admin/board/${config.id}`" :aria-label="t('board.manage')">
              <SettingsIcon class="size-4" />
            </NuxtLink>
          </Button>
          <Button v-if="canWrite" as-child>
            <NuxtLink :to="writeUrl">{{ t("board.uploadPhoto") }}</NuxtLink>
          </Button>
        </div>
      </header>

      <BoardListChoices class="mb-6" />

      <GalleryPhotoRows
        v-if="posts.length"
        v-slot="{ item: post, index, onLoad }"
        :items="posts"
        :row-height="280"
      >
        <NuxtLink
          :to="postUrl(post.uid)"
          class="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        >
          <img
            v-if="post.cover"
            v-bind="coverImage(post.cover, PHOTO_SIZES)"
            :alt="recoverChars(post.title)"
            :data-photo-uid="post.uid"
            :loading="index < 6 ? 'eager' : 'lazy'"
            :fetchpriority="index < 2 ? 'high' : undefined"
            class="bg-media"
            @load="onLoad"
          />
          <span
            v-else
            class="flex aspect-3/2 items-center justify-center gap-2 bg-media text-sm text-media-foreground"
          >
            <LockIcon v-if="post.status === STATUS.SECRET" class="size-4" aria-hidden="true" />
            {{ post.status === STATUS.SECRET ? t("board.secret") : t("gallery.noImage") }}
          </span>
          <span class="mt-2.5 flex items-baseline justify-between gap-3">
            <span class="min-w-0">
              <span class="flex min-w-0 items-center gap-1.5">
                <LockIcon
                  v-if="post.cover && post.status === STATUS.SECRET"
                  class="size-3.5 shrink-0"
                  :aria-label="t('board.secret')"
                />
                <span class="truncate font-medium group-hover:underline">{{ recoverChars(post.title) }}</span>
                <PostMarks only-new :post="post" />
              </span>
              <span class="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                <span class="truncate">{{ recoverChars(post.writer.name) }}</span>
                <UserMemo :user="post.writer" />
                <UserInlineBadges :badges="post.writer.badges" />
              </span>
            </span>
            <ExhibitLikes :count="post.like" />
          </span>
        </NuxtLink>
      </GalleryPhotoRows>

      <div
        v-else
        class="py-32 text-center"
      >
        <ImageIcon class="mx-auto size-7 text-muted-foreground/50" />
        <p class="mt-3 text-sm text-muted-foreground">{{ t("gallery.noPhotos") }}</p>
      </div>

      <BoardListFooter photos class="mt-14 border-t border-border/70 pt-8" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { ImageIcon, LockIcon, SettingsIcon } from "lucide-vue-next"
import BoardListChoices from "~/components/board/list/BoardListChoices.vue"
import BoardListFooter from "~/components/board/list/BoardListFooter.vue"
import PostMarks from "~/components/board/list/PostMarks.vue"
import GalleryPhotoRows from "~/components/gallery/PhotoRows.vue"
import { useNuboListContext } from "~/providers/contexts/list"
import { STATUS } from "~/types/board"
import ExhibitLikes from "./components/ExhibitLikes.vue"

const { t } = useI18n()
const { canWrite, config, isAdmin, isLoggedIn, postUrl, posts } = useNuboListContext()
// 사진이 화면에서 차지하는 폭. 미리 받는 사진과 그리는 사진이 같아야 하므로 함께 쓴다.
const PHOTO_SIZES = "(min-width: 640px) 30rem, 100vw"
usePriorityImage(() => posts.value.slice(0, 2).map((post) => coverImage(post.cover, PHOTO_SIZES)))
const writeUrl = computed(() => {
  const target = `/board/${config.value.id}/write`
  return isLoggedIn.value ? target : `/auth/login?redirect=${target}`
})

</script>
