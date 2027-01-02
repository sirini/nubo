<template>
  <!-- 바깥 모양은 스킨이 class로 정하고, 쓰는 방법은 모든 스킨이 같다. -->
  <p v-if="view.post.commentsClosed && !commentTarget.modify" class="text-center text-sm text-muted-foreground">
    <MessageSquareOffIcon class="mr-1.5 inline size-4 align-[-3px]" aria-hidden="true" />{{ t("comment.closed") }}
  </p>
  <div v-else ref="root">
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
    <CommentGuest v-if="!isLoggedIn" :submit-label="submitLabel" />
    <template v-else>
      <p v-if="restored" role="status" class="mb-3 rounded-md bg-muted/60 px-3 py-2 text-xs leading-5 text-foreground">
        {{ view.config.anonymous ? t("comment.restored") : t("comment.restoredAs", { name: auth.user.name }) }}
        <NuxtLink v-if="!view.config.anonymous" :to="`/user/${auth.user.uid}`" target="_blank" class="ml-1 underline underline-offset-4">{{ t("comment.changeName") }}</NuxtLink>
      </p>
      <NuboTiptapEditor v-model="content" :config="view.config" profile="comment" />
      <div class="mt-3 flex items-center justify-between gap-3">
        <StickerPicker v-if="!commentTarget.modify && !view.config.anonymous" />
        <label
          v-if="!view.config.anonymous"
          class="ml-auto inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground"
          :title="t('comment.secretHelp')"
        >
          <Checkbox v-model="commentSecret" /> {{ t("comment.secretOption") }}
        </label>
        <Button
          type="button"
          size="sm"
          class="h-8 gap-1.5"
          :class="[compact ? 'text-xs' : '', view.config.anonymous ? 'ml-auto' : '']"
          :disabled="submitting || !hasEnoughContent"
          @click="submitComment"
        >
          <LoaderCircleIcon v-if="submitting" class="size-3.5 animate-spin" />
          {{ submitLabel }}
        </Button>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { LoaderCircleIcon, MessageSquareOffIcon } from "lucide-vue-next"
import AnonymousNotice from "~/components/board/AnonymousNotice.vue"
import CommentGuest from "~/components/comment/CommentGuest.vue"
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
  comments,
  findComment,
  isLoggedIn,
  modifyExistComment,
  setReplyComment,
  view,
  writeNewComment,
  writeReplyComment,
} = useNuboViewContext()

const auth = useAuthStore()
const root = ref<HTMLElement>()
// 로그인하기 전에 쓰던 댓글을 가져왔는지
const restored = ref(false)
const submitting = ref(false)
const sticker = useStickerStore()
const isTargeting = computed(() => Boolean(commentTarget.value.reply || commentTarget.value.modify))
const hasEnoughContent = computed(() => {
  if (!import.meta.client) return false
  // 이모티콘을 골랐으면 글자가 없어도 된다.
  if (sticker.selected && !commentTarget.value.modify && !view.value.config.anonymous) return true
  const text = new DOMParser().parseFromString(content.value, "text/html").body.textContent || ""
  return text.trim().length >= MIN_COMMENT_LENGTH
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

// 로그인하고 돌아오면 쓰던 댓글을 이어서 쓰게 한다. 소셜 계정의 이름이 그대로 공개될 수 있으므로 바로 올리지 않고 이름을 보여 준다.
onMounted(async () => {
  if (!isLoggedIn.value) return
  const pending = readPendingComment(view.value.post.uid)
  if (!pending) return
  dropPendingComment()
  const html = commentHtml(pending.text)
  const target = pending.reply && (await findComment(pending.reply)) ? comments.value.find((item) => item.uid === pending.reply) : undefined
  if (target) {
    setReplyComment(target.uid, target.hidden ? "" : target.content)
    content.value = content.value.replace(/<p>&nbsp;<\/p>$/, "") + html
  } else {
    content.value = html
  }
  restored.value = true
  // 화면을 옮긴 뒤 맨 위로 올라가는 일이 끝나고, 편집기가 자리를 잡은 다음에 보여 준다.
  setTimeout(() => root.value?.scrollIntoView({ block: "center" }), 400)
})

const submitComment = async () => {
  if (submitting.value || !hasEnoughContent.value) return
  submitting.value = true
  try {
    const done = commentTarget.value.reply
      ? await writeReplyComment()
      : commentTarget.value.modify
        ? await modifyExistComment()
        : await writeNewComment()
    if (done) restored.value = false
  } finally {
    submitting.value = false
  }
}
</script>
