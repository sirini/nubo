<template>
  <!-- 바깥 모양은 스킨이 class로 정하고, 쓰는 방법은 모든 스킨이 같다. -->
  <p v-if="view.post.commentsClosed && !commentTarget.modify" class="text-center text-sm text-muted-foreground">
    <MessageSquareOffIcon class="mr-1.5 inline size-4 align-[-3px]" aria-hidden="true" />{{ t("comment.closed") }}
  </p>
  <div v-else>
    <div class="mb-3 flex items-center justify-between gap-3">
      <div>
        <h3 class="text-foreground" :class="compact ? 'text-xs font-semibold' : 'text-sm font-medium'">{{ formTitle }}</h3>
        <p v-if="isTargeting" class="mt-0.5 text-muted-foreground" :class="compact ? 'text-[11px]' : 'text-xs'">
          {{ t("comment.cancelHint") }}
        </p>
      </div>
      <Button v-if="isTargeting" type="button" variant="ghost" size="sm" class="h-7 text-xs" @click="cancelCommentTarget">
        {{ t("common.cancel") }}
      </Button>
    </div>
    <AnonymousNotice v-if="view.config.anonymous" brief />
    <NuboTiptapEditor v-if="isLoggedIn" v-model="content" :config="view.config" profile="comment" />
    <p
      v-else
      class="rounded-md border border-border/70 bg-background text-muted-foreground"
      :class="compact ? 'p-3.5 text-xs' : 'p-4 text-sm'"
    >
      {{ t("comment.loginRequired") }}
    </p>
    <div class="mt-3 flex items-center justify-between gap-3">
      <StickerPicker v-if="!commentTarget.modify && !view.config.anonymous" />
      <label
        v-if="isLoggedIn && !view.config.anonymous"
        class="ml-auto inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground"
        :title="t('comment.secretHelp')"
      >
        <Checkbox v-model="commentSecret" /> {{ t("comment.secretOption") }}
      </label>
      <Button
        type="button"
        size="sm"
        class="h-8 gap-1.5"
        :class="[compact ? 'text-xs' : '', isLoggedIn && !view.config.anonymous ? '' : 'ml-auto']"
        :disabled="!isLoggedIn || submitting || !hasEnoughContent"
        @click="submitComment"
      >
        <LoaderCircleIcon v-if="submitting" class="size-3.5 animate-spin" />
        {{ submitLabel }}
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { LoaderCircleIcon, MessageSquareOffIcon } from "lucide-vue-next"
import AnonymousNotice from "~/components/board/AnonymousNotice.vue"
import StickerPicker from "~/components/sticker/StickerPicker.vue"
import { useNuboEditorContext } from "~/providers/contexts/editor"
import { useNuboViewContext } from "~/providers/contexts/view"

// 편집기는 크므로 댓글을 쓸 수 있는 회원에게만 따로 받게 한다.
const NuboTiptapEditor = defineAsyncComponent(() => import("~/components/editor/NuboTiptapEditor.vue"))

// compact: 사진 옆처럼 좁은 자리에서 글자를 한 단계 줄인다.
defineProps<{ compact?: boolean }>()
const { t } = useI18n()
const { content } = useNuboEditorContext()
const {
  cancelCommentTarget,
  commentSecret,
  commentTarget,
  isLoggedIn,
  modifyExistComment,
  view,
  writeNewComment,
  writeReplyComment,
} = useNuboViewContext()

const submitting = ref(false)
const sticker = useStickerStore()
const isTargeting = computed(() => Boolean(commentTarget.value.reply || commentTarget.value.modify))
const hasEnoughContent = computed(() => {
  if (!import.meta.client) return false
  // 이모티콘을 골랐으면 글자가 없어도 된다.
  if (sticker.selected && !commentTarget.value.modify && !view.value.config.anonymous) return true
  const text = new DOMParser().parseFromString(content.value, "text/html").body.textContent || ""
  return text.trim().length >= 10
})
const formTitle = computed(() =>
  commentTarget.value.reply
    ? t("comment.writeReply")
    : commentTarget.value.modify
      ? t("comment.editComment")
      : t("comment.writeComment"),
)
const submitLabel = computed(() =>
  commentTarget.value.reply
    ? t("comment.submitReply")
    : commentTarget.value.modify
      ? t("comment.submitEdit")
      : t("comment.submitComment"),
)

const submitComment = async () => {
  if (!isLoggedIn.value || submitting.value || !hasEnoughContent.value) return
  submitting.value = true
  try {
    if (commentTarget.value.reply) await writeReplyComment()
    else if (commentTarget.value.modify) await modifyExistComment()
    else await writeNewComment()
  } finally {
    submitting.value = false
  }
}
</script>
