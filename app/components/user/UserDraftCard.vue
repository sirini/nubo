<template>
  <Card v-if="drafts?.length">
    <CardHeader>
      <CardTitle class="flex items-center gap-2 text-base">
        <FilePenLineIcon class="size-4" />{{ t("draft.list") }}
        <span class="text-sm font-normal text-muted-foreground tabular-nums">{{ drafts.length }}</span>
      </CardTitle>
      <CardDescription>{{ t("draft.desc") }}</CardDescription>
    </CardHeader>
    <CardContent>
      <DraftList v-model="drafts" @open="(draft) => navigateTo(`/board/${draft.boardId}/write?draft=${draft.uid}`)" />
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { FilePenLineIcon } from "lucide-vue-next"
import DraftList from "~/components/editor/DraftList.vue"
import type { SavedDraft } from "~/types/feed"

const { t } = useI18n()
const { loadDrafts } = usePostTools()
const drafts = ref<SavedDraft[] | null>(null)

onMounted(async () => {
  try {
    const response = await loadDrafts()
    if (response.success) drafts.value = response.result
  } catch {
    // 불러오지 못하면 카드를 보여 주지 않는다.
  }
})
</script>
