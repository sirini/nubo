<template>
  <span v-if="wasEdited(submitted, modified)" :title="dateFull(modified)"> · {{ t("board.edited", { date: date(modified) }) }}</span>
</template>

<script setup lang="ts">
defineProps<{ submitted: number; modified: number }>()
const { t } = useI18n()
</script>
