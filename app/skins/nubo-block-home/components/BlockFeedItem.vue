<template>
  <article
    class="flex h-full gap-4 rounded-lg bg-card p-5"
    :style="{ '--b-text': `var(--board-${post.id}-text, var(--foreground))` }"
  >
    <div class="flex min-w-0 flex-1 flex-col">
      <NuxtLink
        :to="`/board/${post.id}/page/1`"
        class="w-fit text-sm font-bold text-(--b-text) hover:underline"
      >
        {{ recoverChars(boardName) }}
      </NuxtLink>
      <h3 class="mt-1 text-lg font-bold leading-snug tracking-[-0.02em]">
        <NuxtLink :to="`/board/${post.id}/${post.uid}`" class="line-clamp-2 hover:underline">
          {{ recoverChars(post.title) }}
        </NuxtLink>
      </h3>
      <p v-if="summary" class="mt-1.5 line-clamp-2 text-sm leading-6 text-muted-foreground">
        {{ summary }}
      </p>
      <div class="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
        <span class="nubo-meta flex min-w-0 items-center gap-2">
          <Avatar class="size-6">
            <AvatarImage :src="post.writer.profile" alt="" />
            <AvatarFallback class="text-[10px]">{{ recoverChars(post.writer.name).charAt(0) }}</AvatarFallback>
          </Avatar>
          <span class="truncate">{{ recoverChars(post.writer.name) }}</span>
          <UserMemo :user="post.writer" />
          <time class="shrink-0">{{ date(post.submitted) }}</time>
        </span>
        <span class="flex items-center gap-3">
          <BlockCommentCount :count="post.comment" />
          <ReactionPicker
            :max="3"
            :state="{ reactions: post.reactions, myReaction: post.myReaction }"
            :disabled="!isLoggedIn"
            @select="(reaction) => setPostReaction(post, reaction)"
          />
        </span>
      </div>
    </div>
    <NuxtLink
      v-if="post.cover"
      :to="`/board/${post.id}/${post.uid}`"
      class="hidden w-32 shrink-0 overflow-hidden rounded bg-media sm:block"
      tabindex="-1"
      aria-hidden="true"
    >
      <img
        v-bind="coverImage(post.cover, '8rem')"
        alt=""
        loading="lazy"
        class="size-full object-cover"
      />
    </NuxtLink>
  </article>
</template>

<script setup lang="ts">
import { useNuboHomeContext } from "~/providers/contexts/home"
import type { HomePostItem } from "~/types/home"
import BlockCommentCount from "./BlockCommentCount.vue"

const props = defineProps<{ post: HomePostItem; boardName: string }>()
const { isLoggedIn, setPostReaction } = useNuboHomeContext()
const summary = computed(() => recoverChars(stripTags(props.post.content)).trim())
</script>
