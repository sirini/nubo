<template>
  <section :aria-label="t('home.sectionGallery')">
    <div class="mb-6 flex items-end justify-between gap-4">
      <div class="min-w-0">
        <p class="nubo-kicker">Gallery</p>
        <h2 class="mt-1.5 truncate text-xl font-semibold tracking-[-0.025em] sm:text-2xl">
          {{ recoverChars(latest.config.name) }}
        </h2>
        <p v-if="latest.config.info" class="mt-1 truncate text-sm text-muted-foreground">
          {{ recoverChars(latest.config.info) }}
        </p>
      </div>
      <NuxtLink
        :to="`/board/${latest.config.id}/page/1`"
        class="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
      >
        {{ t("home.allPhotos") }} <ArrowRightIcon class="size-3.5" />
      </NuxtLink>
    </div>

    <div v-if="latest.items.length > 0" class="space-y-8">
      <div
        v-if="leadPosts.length > 0"
        class="grid grid-cols-1 gap-6"
        :class="leadPosts.length > 1 ? 'md:grid-cols-2' : ''"
      >
        <article v-for="post in leadPosts" :key="`lead-${post.uid}`" class="group min-w-0">
          <NuxtLink :to="`/board/${post.id}/${post.uid}`" class="block">
            <div class="aspect-3/2 overflow-hidden rounded-lg bg-media">
              <img
                v-if="post.cover"
                v-bind="coverImage(post.cover, '(min-width: 768px) 38rem, 100vw')"
                :alt="recoverChars(post.title)"
                loading="eager"
                class="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              />
              <div
                v-else
                class="flex size-full items-center justify-center text-media-foreground/45"
              >
                <ImageIcon class="size-8" />
              </div>
            </div>

            <div class="mt-3 flex items-baseline justify-between gap-4 px-0.5">
              <div class="min-w-0">
                <h3
                  class="truncate text-base font-medium tracking-[-0.015em] text-foreground transition-colors group-hover:text-muted-foreground"
                >
                  {{ recoverChars(post.title) }}
                </h3>
                <p class="nubo-meta mt-1 truncate">
                  {{ recoverChars(post.writer.name) }} <UserMemo :user="post.writer" /> · {{ date(post.submitted) }}
                </p>
              </div>
              <div class="nubo-meta flex shrink-0 items-center gap-3 tabular-nums">
                <span class="inline-flex items-center gap-1">
                  <HeartIcon
                    class="size-3.5"
                    :class="post.liked ? 'fill-current text-foreground' : ''"
                  />
                  {{ num(post.like) }}
                </span>
                <span class="inline-flex items-center gap-1">
                  <MessageCircleIcon class="size-3.5" />
                  {{ num(post.comment) }}
                </span>
              </div>
            </div>
          </NuxtLink>
        </article>
      </div>

      <div
        v-if="gridPosts.length > 0"
        class="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4"
      >
        <article v-for="(post, index) in gridPosts" :key="`grid-${post.uid}`" class="group min-w-0">
          <NuxtLink :to="`/board/${post.id}/${post.uid}`" class="block">
            <div class="aspect-4/3 overflow-hidden rounded-lg bg-media">
              <img
                v-if="post.cover"
                v-bind="coverImage(post.cover, '(min-width: 1024px) 20rem, (min-width: 640px) 50vw, 100vw')"
                :alt="recoverChars(post.title)"
                :loading="index < 4 ? 'eager' : 'lazy'"
                class="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
              />
              <div
                v-else
                class="flex size-full items-center justify-center text-media-foreground/45"
              >
                <ImageIcon class="size-6" />
              </div>
            </div>

            <div class="mt-2.5 px-0.5">
              <h3
                class="truncate text-sm font-medium tracking-[-0.01em] text-foreground transition-colors group-hover:text-muted-foreground"
              >
                {{ recoverChars(post.title) }}
              </h3>
              <div class="nubo-meta mt-1 flex items-center justify-between gap-2 tabular-nums">
                <span class="truncate">{{ recoverChars(post.writer.name) }}</span>
                <UserMemo :user="post.writer" />
                <span class="flex shrink-0 items-center gap-2.5">
                  <span class="inline-flex items-center gap-1">
                    <HeartIcon
                      class="size-3"
                      :class="post.liked ? 'fill-current text-foreground' : ''"
                    />
                    {{ num(post.like) }}
                  </span>
                  <span class="inline-flex items-center gap-1">
                    <MessageCircleIcon class="size-3" />
                    {{ num(post.comment) }}
                  </span>
                </span>
              </div>
            </div>
          </NuxtLink>
        </article>
      </div>
    </div>

    <div
      v-else
      class="rounded-xl border border-dashed border-border/80 bg-surface/50 px-4 py-12 text-center text-sm text-muted-foreground"
    >
      {{ t("home.noPostsYet") }}
    </div>
  </section>
</template>

<script setup lang="ts">
import { ArrowRightIcon, HeartIcon, ImageIcon, MessageCircleIcon } from "lucide-vue-next"
import type { HomePostResult } from "~/types/home"

const props = defineProps<{ latest: HomePostResult }>()
const { t } = useI18n()

const leadPosts = computed(() =>
  props.latest.items.length >= 2 ? props.latest.items.slice(0, 2) : props.latest.items,
)
const gridPosts = computed(() =>
  props.latest.items.length > 2 ? props.latest.items.slice(2) : [],
)
</script>
