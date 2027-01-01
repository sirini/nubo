<template>
  <div v-if="notes.length || edit.config.anonymous" class="mx-auto w-full max-w-3xl space-y-3 px-4 pt-4 sm:px-6">
    <AnonymousNotice v-if="edit.config.anonymous" />
    <ul v-if="notes.length" class="space-y-1 rounded-lg border border-border/70 bg-muted/40 px-4 py-3 text-sm leading-6 text-muted-foreground">
      <li v-for="[key, params] in notes" :key="key">{{ t(key, params) }}</li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import AnonymousNotice from "~/components/board/AnonymousNotice.vue"
import { boardRuleNotes } from "~/utils/boardRule"

// 이 게시판에서 글을 쓸 때 지킬 것. 어떤 쓰기 스킨을 써도 맨 위에 나온다.
const { t } = useI18n()
const edit = useEditorStore()
const notes = computed(() => boardRuleNotes(edit.config.rule, edit.isAdmin))
</script>
