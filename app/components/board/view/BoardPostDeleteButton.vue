<template>
  <Button
    v-if="isWriter || isAdmin"
    variant="outline"
    class="gap-2 text-destructive hover:text-destructive"
    @click="confirmRemovePost(view.post.uid)"
  >
    <Trash2Icon class="size-4" />
    {{ t("common.delete") }}
  </Button>

  <CommonVConfirmDialog
    v-model="isConfirmRemovePostDialog"
    :title="t('post.deleteTitle')"
    :desc="isWriter ? t('post.deleteDesc') : t('post.trashDesc')"
    :cancel-text="t('board.keepFile')"
    :confirm-text="t('board.confirmDelete')"
    variant="destructive"
    @confirm="remove(view.config.uid, view.post.uid)"
  />
</template>

<script setup lang="ts">
import { Trash2Icon } from "lucide-vue-next"
import { useNuboViewContext } from "~/providers/contexts/view"

const { t } = useI18n()

const {
  confirmRemovePost,
  isAdmin,
  isConfirmRemovePostDialog,
  isWriter,
  remove,
  view,
} = useNuboViewContext()
</script>
