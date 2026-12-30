<template>
  <section class="mx-auto px-4 py-8 sm:px-6 sm:py-12">
    <div class="mx-auto" :style="`max-width: ${Math.max(config.width, 960)}px`">
      <BoardListHeader :write-label="t('deal.share')" />
      <BoardListChoices class="mb-4" />
      <BoardListNotices />
      <ul v-if="posts.length" class="divide-y divide-border/70 overflow-hidden rounded-xl border border-border/80 bg-card">
        <li v-for="post in posts" :key="post.uid"><DealRow :post="post" :to="postUrl(post.uid)" /></li>
      </ul>
      <p v-else class="rounded-xl border border-dashed border-border/80 py-16 text-center text-sm text-muted-foreground">{{ t("deal.empty") }}</p>
      <BoardListFooter class="mt-8" />
    </div>
  </section>
</template>

<script setup lang="ts">
import BoardListChoices from "~/components/board/list/BoardListChoices.vue"
import BoardListFooter from "~/components/board/list/BoardListFooter.vue"
import BoardListHeader from "~/components/board/list/BoardListHeader.vue"
import BoardListNotices from "~/components/board/list/BoardListNotices.vue"
import { useNuboListContext } from "~/providers/contexts/list"
import DealRow from "./components/DealRow.vue"

const { t } = useI18n()
const { config, posts, postUrl } = useNuboListContext()
</script>
