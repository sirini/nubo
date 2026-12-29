<template>
  <section class="mx-auto px-4 py-8 sm:px-6 sm:py-12">
    <div class="mx-auto" :style="`max-width: ${Math.max(config.width, 960)}px`">
      <NuxtLink
        :to="listUrl"
        class="mb-5 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon class="size-3.5" /> {{ recoverChars(config.name) }}
      </NuxtLink>

      <slot></slot>

      <article class="mt-6 overflow-hidden rounded-xl border border-border/80 bg-card">
        <div class="px-5 py-7 sm:px-8 sm:py-9">
          <PostFields />
          <BoardContent :content="view.post.content" />
          <PostPoll />
          <div v-if="view.tags.length" class="mt-8 flex flex-wrap gap-1.5">
            <Badge v-for="tag in view.tags" :key="tag.uid" variant="secondary" class="font-normal" as-child>
              <NuxtLink :to="`/board/${config.id}/search/tag/${encodeURIComponent(tag.name)}/1`">#{{ recoverChars(tag.name) }}</NuxtLink>
            </Badge>
          </div>
          <div class="mt-8 flex justify-end">
            <ReactionPicker
              :state="{ reactions: view.post.reactions, myReaction: view.post.myReaction }"
              :disabled="!isLoggedIn"
              @select="setPostReaction"
            />
          </div>
        </div>
        <section v-if="view.files.length" class="border-t border-border/70 bg-surface/50 px-5 py-4 sm:px-8">
          <h2 class="mb-2.5 text-xs font-medium text-muted-foreground">{{ t("board.attachments") }}</h2>
          <div class="flex flex-wrap gap-2">
            <Button
              v-for="file in view.files"
              :key="file.uid"
              variant="outline"
              size="sm"
              class="h-8 max-w-full gap-1.5 bg-background text-xs"
              @click="downloadFile(file.uid)"
            >
              <PaperclipIcon class="size-3.5 shrink-0" /> <span class="truncate">{{ recoverChars(file.name) }}</span>
            </Button>
          </div>
        </section>
      </article>

      <ItemLinks />
      <slot name="after"></slot>

      <BoardComments
        id="comments"
        class="mt-6 scroll-mt-24 rounded-xl border border-border/80 bg-card px-5 py-6 sm:px-8"
      />

      <footer class="mt-8 flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" size="sm" class="h-8 gap-1.5 text-xs" as-child>
          <NuxtLink :to="listUrl"><ListIcon class="size-3.5" /> {{ t("board.listView") }}</NuxtLink>
        </Button>
        <div class="flex flex-wrap items-center gap-2">
          <PostFollowUp />
          <PostReportButton />
          <Button v-if="isWriter || isAdmin" variant="outline" size="sm" class="h-8 text-xs" as-child>
            <NuxtLink :to="`/board/${config.id}/${view.post.uid}/edit`">{{ t("common.edit") }}</NuxtLink>
          </Button>
          <BoardPostDeleteButton />
        </div>
      </footer>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ArrowLeftIcon, ListIcon, PaperclipIcon } from "lucide-vue-next"
import PostFields from "~/components/board/view/PostFields.vue"
import PostPoll from "~/components/board/view/PostPoll.vue"
import ItemLinks from "~/components/item/ItemLinks.vue"
import PostReportButton from "~/components/moderation/PostReportButton.vue"
import { useNuboViewContext } from "~/providers/contexts/view"
import BoardComments from "./BoardComments.vue"
import BoardContent from "./BoardContent.vue"
import BoardPostDeleteButton from "./BoardPostDeleteButton.vue"
import PostFollowUp from "./PostFollowUp.vue"

const { t } = useI18n()
const route = useRoute()
const { config, downloadFile, isAdmin, isLoggedIn, isWriter, setPostReaction, view } = useNuboViewContext()
const listUrl = computed(() => {
  const page = route.query.page
  const listPage = typeof page === "string" && /^[1-9][0-9]*$/.test(page) ? page : "1"
  return `/board/${config.value.id}/page/${listPage}`
})
</script>
