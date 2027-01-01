<template>
  <ReportButton
    v-if="!isWriter"
    :target-type="REPORT_TARGET.POST"
    :target-uid="view.post.uid"
    :owner-uid="view.post.writer.uid"
  />
</template>

<script setup lang="ts">
import { useNuboViewContext } from "~/providers/contexts/view"
import { REPORT_TARGET } from "~/types/moderation"
import ReportButton from "./ReportButton.vue"

const { isWriter, view } = useNuboViewContext()
</script>
