<template>
  <!-- 지난번에 글을 고치다가 나갔을 때 이어서 고칠지 묻는다. -->
  <div v-if="edit.keptEdit" class="mx-auto max-w-3xl px-4 pt-6 sm:px-6" role="status">
    <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-lg border border-border bg-surface px-4 py-3">
      <p class="min-w-0 flex-1 basis-64 break-keep text-sm leading-6">
        {{ t("draft.keptEdit", { time: dateFull(edit.keptEdit.updatedAt) }) }}
        <span v-if="edit.isPostChangedSince" class="block text-muted-foreground">{{ t("draft.keptEditChanged") }}</span>
      </p>
      <div class="flex gap-2">
        <Button type="button" size="sm" @click="edit.restoreEdit()">{{ t("draft.continueEdit") }}</Button>
        <Button type="button" size="sm" variant="ghost" @click="edit.discardEdit()">{{ t("draft.discardEdit") }}</Button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
const edit = useEditorStore()
</script>
