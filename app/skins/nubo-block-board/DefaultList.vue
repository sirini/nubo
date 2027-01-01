<template>
  <section class="mx-auto px-3 py-4 sm:px-6 sm:py-8">
    <div class="mx-auto" :style="`max-width: ${Math.max(config.width, 1040)}px`">
      <div class="overflow-hidden rounded-lg">
      <header
        class="flex flex-col gap-6 bg-(--board,var(--primary)) px-6 pb-7 pt-10 text-(--board-on,var(--primary-foreground)) sm:px-8 sm:pt-14 md:flex-row md:items-end md:justify-between"
      >
        <div class="min-w-0">
          <h1
            class="text-4xl leading-tight tracking-[-0.02em] sm:text-5xl"
            style="font-family: var(--font-display, inherit); font-weight: 600"
          >
            {{ recoverChars(config.name) }}
          </h1>
          <p v-if="config.info" class="mt-2.5 max-w-[40em] text-base leading-6">
            {{ recoverChars(config.info) }}
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <Button
            v-if="isAdmin"
            variant="ghost"
            size="icon"
            class="text-current hover:bg-black/15 hover:text-current"
            as-child
          >
            <NuxtLink :to="`/admin/board/${config.id}`" :aria-label="t('board.manage')">
              <SettingsIcon class="size-4" />
            </NuxtLink>
          </Button>
          <Button v-if="canWrite" variant="secondary" class="gap-1.5 bg-card font-semibold text-foreground hover:bg-accent" as-child>
            <NuxtLink :to="writeUrl">
              <PenLineIcon class="size-4" /> {{ t("board.writePost") }}
            </NuxtLink>
          </Button>
        </div>
      </header>

      <div class="bg-card p-2 sm:p-3">
        <BoardListChoices class="mb-2 px-1 sm:px-2" />
        <ul v-if="notices.length || posts.length">
          <li v-for="{ post, notice } in rows" :key="`${notice ? 'notice' : 'post'}-${post.uid}`">
            <NuxtLink
              :to="postUrl(post.uid)"
              class="flex items-center gap-4 rounded-md px-3 py-3 transition-colors hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-4"
              :class="notice ? 'mb-1 bg-surface-subtle' : ''"
            >
              <Avatar class="size-10 shrink-0">
                <AvatarImage :src="post.writer.profile" alt="" />
                <AvatarFallback class="text-sm">{{ recoverChars(post.writer.name).charAt(0) }}</AvatarFallback>
              </Avatar>

              <span class="min-w-0 flex-1">
                <span class="flex min-w-0 items-center gap-2">
                  <span
                    v-if="notice"
                    class="shrink-0 rounded bg-(--board,var(--primary)) px-1.5 py-0.5 text-xs font-bold text-(--board-on,var(--primary-foreground))"
                    >{{ t("board.notice") }}</span
                  >
                  <LockIcon
                    v-if="post.status === STATUS.SECRET"
                    class="size-4 shrink-0 text-muted-foreground"
                    :aria-label="t('board.secret')"
                  />
                  <span class="truncate text-base font-semibold tracking-[-0.01em]">
                    {{ recoverChars(post.title) }}
                  </span>
                  <PostMarks :post="post" />
                  <ReactionSummary
                    :state="{ reactions: post.reactions, myReaction: post.myReaction }"
                    class="hidden shrink-0 text-xs sm:inline-flex"
                  />
                </span>
                <span class="nubo-meta mt-1 flex min-w-0 gap-2.5">
                  <span class="truncate font-medium text-foreground/80">{{ recoverChars(post.writer.name) }}</span>
                  <UserMemo :user="post.writer" />
                  <time class="shrink-0">{{ date(post.submitted) }}</time>
                  <span class="shrink-0">{{ t("board.views") }} {{ num(post.hit) }}</span>
                  <span v-if="config.useCategory && post.category.name" class="hidden truncate sm:inline">
                    {{ recoverChars(post.category.name) }}
                  </span>
                </span>
              </span>

              <span
                v-if="post.comment > 0"
                class="inline-flex min-w-12 shrink-0 items-center justify-center gap-1.5 text-base font-bold tabular-nums text-(--board-text,var(--foreground))"
                :aria-label="t('blockSkin.commentCount', { count: post.comment })"
              >
                <MessageCircleIcon class="size-[1.125rem]" aria-hidden="true" /> {{ num(post.comment) }}
              </span>
            </NuxtLink>
          </li>
        </ul>
        <p v-else class="py-20 text-center text-sm text-muted-foreground">{{ t("board.noPosts") }}</p>
      </div>
      </div>

      <BoardListFooter class="mt-8 pt-2" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { LockIcon, MessageCircleIcon, PenLineIcon, SettingsIcon } from "lucide-vue-next"
import BoardListChoices from "~/components/board/list/BoardListChoices.vue"
import BoardListFooter from "~/components/board/list/BoardListFooter.vue"
import PostMarks from "~/components/board/list/PostMarks.vue"
import { useNuboListContext } from "~/providers/contexts/list"
import { STATUS } from "~/types/board"

const { t } = useI18n()
const { canWrite, config, isAdmin, isLoggedIn, notices, postUrl, posts } = useNuboListContext()
const writeUrl = computed(() => {
  const target = `/board/${config.value.id}/write`
  return isLoggedIn.value ? target : `/auth/login?redirect=${target}`
})

const rows = computed(() => [
  ...notices.value.map((post) => ({ post, notice: true })),
  ...posts.value.map((post) => ({ post, notice: false })),
])


</script>
