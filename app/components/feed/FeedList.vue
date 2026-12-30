<template>
  <div>
    <ul v-if="items.length" class="divide-y divide-border/70">
      <li v-for="item in items" :key="item.uid">
        <NuxtLink :to="feedLink(item, kind)" class="group flex items-start gap-3 py-3.5">
          <span class="min-w-0 flex-1">
            <span class="flex min-w-0 items-center gap-1.5 text-sm font-medium">
              <LockIcon v-if="item.secret" class="size-3.5 shrink-0 text-muted-foreground" :aria-label="t('feed.secret')" />
              <span class="truncate group-hover:underline">{{ kind === "comments" ? summary(item) : recoverChars(item.title) }}</span>
              <span v-if="item.comment" class="shrink-0 text-xs text-primary tabular-nums">[{{ item.comment }}]</span>
            </span>
            <span v-if="kind === 'comments'" class="nubo-meta mt-1 block truncate">{{ t("feed.onPost", { title: recoverChars(item.title) }) }}</span>
            <span class="nubo-meta mt-1 block truncate">{{ [recoverChars(item.board.name), ...(showWriter ? [recoverChars(item.writer.name)] : []), date(item.submitted), ...(item.like ? [t("feed.likes", { count: item.like })] : [])].join(" · ") }}</span>
          </span>
          <img v-if="item.cover" :src="item.cover" alt="" loading="lazy" class="size-14 shrink-0 rounded-md bg-muted object-cover" />
        </NuxtLink>
      </li>
    </ul>
    <p v-else class="py-14 text-center text-sm text-muted-foreground">{{ t(kind === "comments" ? "feed.noComments" : "feed.noPosts") }}</p>
    <div v-if="hasNext" class="mt-5 flex justify-center">
      <Button type="button" variant="outline" size="sm" :disabled="isLoading" @click="more">{{ t(isLoading ? "common.loading" : "feed.more") }}</Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { LockIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import type { FeedItem, FeedKind, FeedList } from "~/types/feed"
import { feedLink } from "~/utils/feed"

// 여러 게시판의 글이나 댓글. first는 이미 읽은 첫 쪽이고, 이어지는 것은 단추를 누를 때 읽는다.
const props = defineProps<{ kind: FeedKind; first: FeedList; userUid?: number; showWriter?: boolean }>()
const { t } = useI18n()
const { loadFeed } = usePostTools()
const items = ref<FeedItem[]>([])
const hasNext = ref(false)
const isLoading = ref(false)
watch(() => props.first, (first) => {
  items.value = [...first.items]
  hasNext.value = first.hasNext
}, { immediate: true })

const summary = (item: FeedItem) =>
  commentSummary(item.content ?? "", { sticker: t("comment.summarySticker"), photo: t("comment.summaryPhoto"), removed: t("comment.removed") })

const more = async () => {
  const first = props.first
  isLoading.value = true
  try {
    const response = await loadFeed(props.kind, props.userUid ?? 0, items.value.at(-1)?.uid ?? 0)
    if (first !== props.first) return
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    items.value.push(...response.result.items)
    hasNext.value = response.result.hasNext
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    isLoading.value = false
  }
}
</script>
