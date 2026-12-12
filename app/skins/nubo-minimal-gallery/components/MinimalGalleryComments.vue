<template>
  <section
    id="comments"
    class="scroll-mt-24 border-t border-border/70 pt-6"
    aria-labelledby="minimal-gallery-comments-title"
  >
    <h2 id="minimal-gallery-comments-title" class="nubo-section-title mb-5">
      댓글 <span class="nubo-meta ml-1">{{ num(view.post.comment) }}</span>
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
      아직 댓글이 없습니다. 첫 댓글을 남겨보세요.
    </p>

    <div class="mt-6 rounded-xl border border-border/70 bg-surface/60 p-4">
      <div class="mb-3 flex items-center justify-between gap-3">
        <div>
          <h3 class="text-xs font-semibold text-foreground">{{ formTitle }}</h3>
          <p
            v-if="commentTarget.reply || commentTarget.modify"
            class="mt-0.5 text-[11px] text-muted-foreground"
          >
            취소하면 작성 중인 내용이 지워집니다.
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
          취소
        </Button>
      </div>
      <NuboTiptapEditor
        v-if="isLoggedIn"
        v-model="content"
        :config="view.config"
        profile="comment"
      />
      <p v-else class="rounded-md border border-border/70 bg-background p-3.5 text-xs text-muted-foreground">
        로그인 후 댓글을 작성할 수 있습니다.
      </p>
      <div class="mt-3 flex justify-end">
        <Button
          type="button"
          size="sm"
          class="h-8 gap-1.5 text-xs"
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
      title="댓글 삭제"
      desc="선택한 댓글을 삭제하시겠습니까?"
      cancel-text="그대로 두기"
      confirm-text="삭제하기"
      variant="destructive"
      @confirm="removeComment()"
    />
  </section>
</template>

<script setup lang="ts">
import { LoaderCircleIcon } from "lucide-vue-next"
import CommentNode from "~/components/comment/CommentNode.vue"
import NuboTiptapEditor from "~/components/editor/NuboTiptapEditor.vue"
import { useNuboEditorContext } from "~/providers/contexts/editor"
import { useNuboViewContext } from "~/providers/contexts/view"
import { buildCommentTree } from "~/types/comment"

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
const hasEnoughContent = computed(() => {
  if (!import.meta.client) return false
  const text = new DOMParser().parseFromString(content.value, "text/html").body.textContent || ""
  return text.trim().length >= 10
})
const formTitle = computed(() =>
  commentTarget.value.reply ? "답글 작성" : commentTarget.value.modify ? "댓글 수정" : "댓글 작성",
)
const submitLabel = computed(() =>
  commentTarget.value.reply
    ? "답글 남기기"
    : commentTarget.value.modify
      ? "수정 완료"
      : "댓글 남기기",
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
