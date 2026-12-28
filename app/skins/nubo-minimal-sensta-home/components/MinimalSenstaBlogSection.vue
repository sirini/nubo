<template>
  <section :aria-label="t('home.sectionJournal')">
    <div class="mb-5 flex items-end justify-between gap-4">
      <div class="min-w-0">
        <p class="nubo-kicker">Journal</p>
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
        {{ t("home.allArticles") }} <ArrowRightIcon class="size-3.5" />
      </NuxtLink>
    </div>

    <div v-if="latest.items.length > 0" class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <NuxtLink
        v-for="post in latest.items"
        :key="post.uid"
        :to="`/board/${post.id}/${post.uid}`"
        class="group grid min-h-40 grid-cols-[minmax(0,1fr)_7.5rem] gap-5 rounded-xl border border-border/70 bg-surface/35 p-4 transition-colors hover:bg-surface/80 sm:grid-cols-[minmax(0,1fr)_9.5rem] sm:p-5"
      >
        <div class="flex min-w-0 flex-col">
          <div class="nubo-meta">
            {{ recoverChars(post.writer.name) }} <UserMemo :user="post.writer" /> · {{ date(post.submitted) }}
          </div>
          <h3
            class="mt-2.5 line-clamp-2 text-base font-semibold leading-snug tracking-[-0.015em] text-foreground transition-colors group-hover:text-muted-foreground"
          >
            {{ recoverChars(post.title) }}
          </h3>
          <p class="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
            {{ recoverChars(stripTags(post.content)) }}
          </p>
          <div class="nubo-meta mt-auto flex items-center gap-3 pt-3 tabular-nums">
            <span class="inline-flex items-center gap-1">
              <HeartIcon class="size-3" /> {{ num(post.like) }}
            </span>
            <span class="inline-flex items-center gap-1">
              <MessageCircleIcon class="size-3" /> {{ num(post.comment) }}
            </span>
          </div>
        </div>

        <div class="overflow-hidden rounded-lg bg-media">
          <img
            v-if="post.cover"
            v-bind="coverImage(post.cover, '9.5rem')"
            :alt="recoverChars(post.title)"
            loading="lazy"
            class="size-full min-h-28 object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          <div v-else class="flex size-full items-center justify-center text-media-foreground/45">
            <BookOpenIcon class="size-5" />
          </div>
        </div>
      </NuxtLink>
    </div>

    <div
      v-else
      class="rounded-xl border border-dashed border-border/80 bg-surface/50 px-4 py-10 text-center text-sm text-muted-foreground"
    >
      {{ t("home.noPostsYet") }}
    </div>
  </section>
</template>

<script setup lang="ts">
import { ArrowRightIcon, BookOpenIcon, HeartIcon, MessageCircleIcon } from "lucide-vue-next"
import type { HomePostResult } from "~/types/home"

defineProps<{ latest: HomePostResult }>()
const { t } = useI18n()
</script>
