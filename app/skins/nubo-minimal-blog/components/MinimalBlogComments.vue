<template>
  <section
    class="mx-auto max-w-3xl border-t border-border/70 px-4 py-10 sm:px-6"
    aria-labelledby="minimal-blog-comments-title"
  >
    <h2 id="minimal-blog-comments-title" class="nubo-section-title mb-6">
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
      class="rounded-lg border border-dashed border-border/80 py-10 text-center text-sm text-muted-foreground"
    >
      {{ t("comment.empty") }}
    </p>

    <CommentMore />
    <CommentForm class="mt-8 rounded-xl border border-border/70 bg-surface/60 p-4 sm:p-5" />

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
import CommentForm from "~/components/comment/CommentForm.vue"
import CommentMore from "~/components/comment/CommentMore.vue"
import CommentNode from "~/components/comment/CommentNode.vue"
import { useNuboViewContext } from "~/providers/contexts/view"
import { buildCommentTree } from "~/types/comment"

const { t } = useI18n()
const { comments, isConfirmRemoveCommentDialog, removeComment, view } = useNuboViewContext()
const tree = computed(() => buildCommentTree(comments.value))
</script>
