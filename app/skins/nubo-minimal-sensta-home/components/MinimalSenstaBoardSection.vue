<template>
  <section class="min-w-0" :aria-label="t('home.sectionBoard')">
    <div class="mb-4 flex items-end justify-between gap-4">
      <div class="min-w-0">
        <p class="nubo-kicker">Community</p>
        <h2 class="mt-1.5 truncate text-lg font-semibold tracking-[-0.02em] sm:text-xl">
          {{ recoverChars(latest.config.name) }}
        </h2>
        <p v-if="latest.config.info" class="mt-0.5 truncate text-xs text-muted-foreground sm:text-sm">
          {{ recoverChars(latest.config.info) }}
        </p>
      </div>
      <NuxtLink
        :to="`/board/${latest.config.id}/page/1`"
        class="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
      >
        {{ t("home.viewAll") }} <ArrowRightIcon class="size-3.5" />
      </NuxtLink>
    </div>

    <div class="divide-y divide-border/65 border-y border-border/70">
      <NuxtLink
        v-for="post in latest.items"
        :key="post.uid"
        :to="`/board/${post.id}/${post.uid}`"
        class="group flex items-center justify-between gap-4 py-3 transition-colors hover:bg-surface/60 sm:px-2"
      >
        <div class="min-w-0 flex-1">
          <div class="flex min-w-0 items-center gap-2">
            <span
              class="truncate text-sm font-medium text-foreground transition-colors group-hover:text-muted-foreground"
            >
              {{ recoverChars(post.title) }}
            </span>
            <span
              v-if="post.comment > 0"
              class="shrink-0 text-xs font-medium text-muted-foreground tabular-nums"
            >
              [{{ num(post.comment) }}]
            </span>
          </div>
          <div class="nubo-meta mt-1 flex items-center gap-2">
            <span class="truncate">{{ recoverChars(post.writer.name) }}</span>
            <UserMemo :user="post.writer" />
            <span aria-hidden="true">·</span>
            <time class="shrink-0">{{ date(post.submitted) }}</time>
          </div>
        </div>

        <div class="nubo-meta flex shrink-0 items-center gap-1 tabular-nums">
          <EyeIcon class="size-3.5" />
          <span>{{ num(post.hit) }}</span>
        </div>
      </NuxtLink>

      <div
        v-if="latest.items.length === 0"
        class="py-10 text-center text-sm text-muted-foreground"
      >
        {{ t("home.noPostsYet") }}
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ArrowRightIcon, EyeIcon } from "lucide-vue-next"
import type { HomePostResult } from "~/types/home"

defineProps<{ latest: HomePostResult }>()
const { t } = useI18n()
</script>
