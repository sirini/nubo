<template>
  <section
    id="comments"
    class="scroll-mt-24 border-t border-border/70 pt-6"
    aria-labelledby="exhibit-gallery-comments-title"
  >
    <h2 id="exhibit-gallery-comments-title" class="nubo-section-title mb-5">
      {{ t("comment.heading") }} <span class="nubo-meta ml-1">{{ num(view.post.comment) }}</span>
    </h2>

    <div v-if="comments.length">
      <CommentNode
        v-for="(node, index) in tree"
        :key="node.comment.uid"
        :node="node"
        :depth="0"
        :is-first="index === 0"
      />
    </div>
    <p
      v-else
      class="rounded-lg border border-dashed border-border/80 py-8 text-center text-xs text-muted-foreground"
    >
      {{ t("comment.empty") }}
    </p>

    <div class="mt-6 rounded-xl border border-border/70 bg-surface/60 p-4">
      <div class="mb-3 flex items-center justify-between gap-3">
        <div>
          <h3 class="text-xs font-semibold text-foreground">{{ formTitle }}</h3>
          <p
            v-if="commentTarget.reply || commentTarget.modify"
            class="mt-0.5 text-[11px] text-muted-foreground"
          >
            {{ t("comment.cancelHint") }}
          </p>
        </div>
        <Button
          v-if="commentTarget.reply || commentTarget.modify"
          type="button"
          variant="ghost"
          size="sm"
          class="h-7 text-xs"
          @click="cancelTarget"
        >
          {{ t("common.cancel") }}
        </Button>
      </div>
      <NuboTiptapEditor
        v-if="isLoggedIn"
        v-model="content"
        :config="view.config"
        profile="comment"
      />
      <p v-else class="rounded-md border border-border/70 bg-background p-3.5 text-xs text-muted-foreground">
        {{ t("comment.loginRequired") }}
      </p>
      <div class="mt-3 flex items-center justify-between gap-3">
        <StickerPicker v-if="!commentTarget.modify" />
        <Button
          type="button"
          size="sm"
          class="ml-auto h-8 gap-1.5 text-xs"
          :disabled="!isLoggedIn || submitting || !hasEnoughContent"
          @click="submitComment"
        >
          <LoaderCircleIcon v-if="submitting" class="size-3.5 animate-spin" />
          {{ submitLabel }}
        </Button>
      </div>
    </div>

    <CommonVConfirmDialog
      v-model="isConfirmRemoveCommentDialog"
      :title="t('comment.deleteTitle')"
      :desc="t('comment.deleteDesc')"
      :cancel-text="t('board.keepFile')"
      :confirm-text="t('board.confirmDelete')"
      variant="destructive"
      @confirm="removeComment()"
    />
  </section>
</template>

<script setup lang="ts">
import { LoaderCircleIcon } from "lucide-vue-next"
import CommentNode from "~/components/comment/CommentNode.vue"
import StickerPicker from "~/components/sticker/StickerPicker.vue"
import { useNuboEditorContext } from "~/providers/contexts/editor"
import { useNuboViewContext } from "~/providers/contexts/view"
import { buildCommentTree } from "~/types/comment"

// 편집기는 크므로 댓글을 쓸 수 있는 회원에게만 따로 받게 한다.
const NuboTiptapEditor = defineAsyncComponent(() => import("~/components/editor/NuboTiptapEditor.vue"))

const { t } = useI18n()
const { content } = useNuboEditorContext()
const {
  cancelCommentTarget,
  comments,
  commentTarget,
  isConfirmRemoveCommentDialog,
  isLoggedIn,
  modifyExistComment,
  removeComment,
  view,
  writeNewComment,
  writeReplyComment,
} = useNuboViewContext()
const submitting = ref(false)
const tree = computed(() => buildCommentTree(comments.value))
const sticker = useStickerStore()
const hasEnoughContent = computed(() => {
  if (!import.meta.client) return false
  // 이모티콘을 골랐으면 글자가 없어도 된다.
  if (sticker.selected && !commentTarget.value.modify) return true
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

const cancelTarget = () => {
  cancelCommentTarget()
}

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
