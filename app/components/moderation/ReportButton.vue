<template>
  <template v-if="canReport">
    <Button
      type="button"
      variant="ghost"
      size="sm"
      class="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
      @click="open = true"
    >
      <FlagIcon class="size-3.5" /> {{ t("report.action") }}
    </Button>
    <ReportDialog v-model:open="open" :target-type="targetType" :target-uid="targetUid" />
  </template>
</template>

<script setup lang="ts">
import { FlagIcon } from "lucide-vue-next"
import type { ReportTarget } from "~/types/moderation"
import ReportDialog from "./ReportDialog.vue"

const props = defineProps<{ targetType: ReportTarget; targetUid: number; ownerUid: number }>()
const { t } = useI18n()
const auth = useAuthStore()
const open = ref(false)
const canReport = computed(
  () => auth.isLoggedIn && props.targetUid > 0 && props.ownerUid !== auth.user.uid,
)
</script>
