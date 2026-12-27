<template>
  <ReportDialog
    v-model:open="isOpenReportForm"
    :target-type="REPORT_TARGET.USER"
    :target-uid="profileUser.uid"
  />
</template>

<script setup lang="ts">
import ReportDialog from "~/components/moderation/ReportDialog.vue"
import { useNuboProfileContext } from "~/providers/contexts/profile"
import { REPORT_TARGET } from "~/types/moderation"

const { isOpenReportForm, profileUser } = useNuboProfileContext()
</script>
