<template>
  <span v-if="isNew || (!onlyNew && (post.hasImage || post.hasFile))" class="inline-flex shrink-0 items-center gap-1 self-center text-muted-foreground">
    <ImageIcon v-if="!onlyNew && post.hasImage" class="size-3.5" role="img" :aria-label="t('board.hasImage')" />
    <PaperclipIcon v-if="!onlyNew && post.hasFile" class="size-3.5" role="img" :aria-label="t('board.hasFile')" />
    <span v-if="isNew" class="text-xs font-bold leading-none text-primary">{{ t("board.newPost") }}</span>
  </span>
</template>

<script setup lang="ts">
import { ImageIcon, PaperclipIcon } from "lucide-vue-next"
import type { BoardListItem } from "~/types/board"

// 제목 옆에 붙는 사진, 첨부 파일, 새 글 표시
const props = defineProps<{ post: BoardListItem; onlyNew?: boolean }>()
const { t } = useI18n()
const board = useBoardStore()
const isNew = computed(() => isNewPost(props.post.submitted, board.loadedAt))
</script>
