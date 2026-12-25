<template>
  <PostEditorForm :mode="mode" :heading="mode === 'write' ? t('trade.newTitle') : t('trade.editTitle')">
    <TradeFields />
  </PostEditorForm>
</template>

<script setup lang="ts">
import PostEditorForm from "~/components/editor/PostEditorForm.vue"
import TradeFields from "./TradeFields.vue"

defineProps<{ mode: "write" | "modify" }>()
const { t } = useI18n()
</script>
