<template>
  <PostEditorForm :mode="mode" :heading="mode === 'write' ? t('deal.newTitle') : t('deal.editTitle')">
    <template #lead><DealFields /></template>
  </PostEditorForm>
</template>

<script setup lang="ts">
import DealFields from "~/components/deal/DealFields.vue"
import PostEditorForm from "~/components/editor/PostEditorForm.vue"

defineProps<{ mode: "write" | "modify" }>()
const { t } = useI18n()
</script>
