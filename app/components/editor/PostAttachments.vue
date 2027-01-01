<template>
  <!-- 첨부 파일을 고르고, 편집하고, 이미 올린 것을 지운다. -->
  <div class="space-y-2.5">
    <Label class="text-xs font-medium text-muted-foreground">{{ t("board.attachments") }}</Label>
    <div class="rounded-lg border border-dashed border-border/90 bg-surface/60 p-4">
      <input
        class="block w-full cursor-pointer text-xs text-muted-foreground file:mr-3 file:rounded-md file:border file:border-border file:bg-background file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-foreground hover:file:bg-accent"
        type="file"
        multiple
        @change="changeFileList"
      />
    </div>
    <PhotoAttachments />
    <ul v-if="mode === 'modify' && files.length" class="space-y-1.5">
      <li
        v-for="(file, index) in files"
        :key="file.uid"
        class="flex items-center justify-between rounded-md border border-border/70 bg-surface/60 px-3 py-1.5 text-xs"
      >
        <span class="truncate">{{ recoverChars(file.name) }}</span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          class="size-7 shrink-0 text-destructive"
          :aria-label="t('board.deleteExistingAttachment')"
          @click="confirmRemoveFile(file.uid, index)"
        >
          <Trash2Icon class="size-3.5" />
        </Button>
      </li>
    </ul>
    <CommonVConfirmDialog
      v-model="isConfirmDialog"
      :title="t('board.deleteAttachmentTitle')"
      :desc="t('board.deleteAttachmentDesc')"
      :cancel-text="t('board.keepFile')"
      :confirm-text="t('board.confirmDelete')"
      variant="destructive"
      @confirm="removeAttachedFile()"
    />
  </div>
</template>

<script setup lang="ts">
import { Trash2Icon } from "lucide-vue-next"
import PhotoAttachments from "~/components/photo/PhotoAttachments.vue"
import { useNuboWriteContext } from "~/providers/contexts/write"

defineProps<{ mode: "write" | "modify" }>()
const { t } = useI18n()
const { changeFileList, confirmRemoveFile, files, isConfirmDialog, removeAttachedFile } = useNuboWriteContext()
</script>
