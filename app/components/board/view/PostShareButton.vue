<template>
  <Button v-if="view.post.uid > 0" type="button" variant="ghost" size="sm" class="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground" @click="share">
    <Share2Icon class="size-3.5" /> {{ t("board.share") }}
  </Button>
</template>

<script setup lang="ts">
import { Share2Icon } from "lucide-vue-next"
import { useNuboViewContext } from "~/providers/contexts/view"

const { t } = useI18n()
const { view } = useNuboViewContext()
const sharePage = useSharePage()
const share = () => sharePage(`/board/${view.value.config.id}/${view.value.post.uid}`, recoverChars(view.value.post.title))
</script>
