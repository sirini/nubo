<template>
  <article class="py-6 first:pt-0">
    <div class="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
      <div class="min-w-0">
        <div class="nubo-meta flex flex-wrap items-center gap-2">
          <NuxtLink
            :to="`/board/${post.id}/page/1`"
            class="rounded bg-surface-subtle px-1.5 py-0.5 font-medium text-foreground/80 transition-colors hover:bg-accent"
          >
            {{ recoverChars(boardName) }}
          </NuxtLink>
          <span>{{ recoverChars(post.writer.name) }}</span>
          <UserMemo :user="post.writer" />
          <span>·</span>
          <span>{{ date(post.submitted) }}</span>
        </div>

        <NuxtLink :to="`/board/${post.id}/${post.uid}`" class="group block">
          <h2
            class="mt-2 text-base font-semibold leading-snug tracking-[-0.02em] text-foreground transition-colors group-hover:text-muted-foreground sm:text-lg"
          >
            {{ recoverChars(post.title) }}
          </h2>
        </NuxtLink>

        <p v-if="summary" class="mt-1.5 line-clamp-2 text-sm leading-6 text-muted-foreground">
          {{ summary }}
        </p>

        <div class="mt-3.5 flex flex-wrap items-center gap-3">
          <ReactionPicker
            :max="3"
            :state="{ reactions: post.reactions, myReaction: post.myReaction }"
            :disabled="!isLoggedIn"
            @select="(reaction) => setPostReaction(post, reaction)"
          />
          <NuxtLink
            :to="`/board/${post.id}/${post.uid}#comments`"
            class="nubo-meta inline-flex items-center gap-1 rounded-md px-2 py-1 transition-colors hover:bg-accent hover:text-foreground"
          >
            <MessageCircleIcon class="size-3.5" /> {{ num(post.comment) }}
          </NuxtLink>
          <span class="nubo-meta">{{ t("home.views") }} {{ num(post.hit) }}</span>
        </div>
      </div>

      <NuxtLink
        v-if="post.cover"
        :to="`/board/${post.id}/${post.uid}`"
        class="group block overflow-hidden rounded-lg bg-media sm:w-36"
      >
        <img
          v-bind="coverImage(post.cover, '(min-width: 640px) 9rem, 100vw')"
          :alt="recoverChars(post.title)"
          loading="lazy"
          class="aspect-4/3 w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </NuxtLink>
    </div>
  </article>
</template>

<script setup lang="ts">
import { MessageCircleIcon } from "lucide-vue-next"
import { useNuboHomeContext } from "~/providers/contexts/home"
import type { HomePostItem } from "~/types/home"

const props = defineProps<{
  post: HomePostItem
  boardName: string
}>()

const { t } = useI18n()
const { isLoggedIn, setPostReaction } = useNuboHomeContext()
const summary = computed(() => recoverChars(stripTags(props.post.content)).trim())
</script>
