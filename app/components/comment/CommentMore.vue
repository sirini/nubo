<template>
  <div v-if="hasMoreComments" class="border-t border-border/60 pt-4 text-center">
    <Button type="button" variant="outline" size="sm" :disabled="isLoadingComments" @click="loadMoreComments()">
      {{ isLoadingComments ? t("common.loading") : t("comment.more", { count: num(remaining) }) }}
    </Button>
  </div>
</template>

<script setup lang="ts">
import { useNuboViewContext } from "~/providers/contexts/view"

// 아직 불러오지 않은 댓글. 주소가 #comment-번호로 끝나면 그 댓글이 나올 때까지 불러와 그 자리로 간다.
const { t } = useI18n()
const route = useRoute()
const { comments, findComment, hasMoreComments, isLoadingComments, loadMoreComments, view } = useNuboViewContext()
const remaining = computed(() => Math.max(1, view.value.post.comment - comments.value.length))

const goTo = async (hash: string) => {
  const uid = Number(/^#comment-(\d+)$/.exec(hash)?.[1] ?? 0)
  if (!uid) return
  const found = await findComment(uid)
  await nextTick()
  document.getElementById(found ? `comment-${uid}` : "comments")?.scrollIntoView({ block: found ? "center" : "start" })
}
onMounted(() => void goTo(route.hash))
watch(() => route.hash, (hash) => void goTo(hash))
</script>
