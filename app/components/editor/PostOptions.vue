<template>
  <!-- 글을 올릴 때 고르는 옵션. 새 옵션은 여기에 더하면 모든 스킨의 글쓰기에 나온다. -->
  <div class="flex flex-wrap items-end gap-x-5 gap-y-2 pb-1.5">
    <label v-if="!config.anonymous" :class="LABEL"><Checkbox v-model="isSecret" /> {{ t("board.secret") }}</label>
    <label :class="LABEL"><Checkbox v-model="commentsClosed" /> {{ t("board.commentsClosed") }}</label>
    <label v-if="isAdmin" :class="LABEL"><Checkbox v-model="isNotice" /> {{ t("board.notice") }}</label>
    <p v-if="config.anonymous && isAdmin && isNotice" class="w-full text-xs leading-5 text-muted-foreground">{{ t("anonymous.notice") }}</p>
  </div>
</template>

<script setup lang="ts">
import { useNuboEditorContext } from "~/providers/contexts/editor"
import { useNuboWriteContext } from "~/providers/contexts/write"

const LABEL = "inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground"
const { t } = useI18n()
const { config } = useNuboEditorContext()
const { commentsClosed, isAdmin, isNotice, isSecret } = useNuboWriteContext()
</script>
