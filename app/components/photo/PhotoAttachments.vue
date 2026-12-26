<template>
  <!-- 아직 올리지 않은 첨부 목록. 사진은 올리기 전에 바로 편집할 수 있다. -->
  <ul v-if="attaches.length" class="grid gap-2 sm:grid-cols-2">
    <li
      v-for="(file, index) in attaches"
      :key="getPreviewThumbnail(file.name, file) || `${file.name}-${index}`"
      class="flex min-w-0 items-center gap-3 rounded-lg border border-border/70 bg-card p-2 text-xs"
    >
      <button
        v-if="getPreviewThumbnail(file.name, file) && canEditPhoto(file)"
        type="button"
        class="shrink-0 cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        :aria-label="t('photo.editAria', { name: file.name })"
        @click="editAttachment(index)"
      >
        <img :src="getPreviewThumbnail(file.name, file)" alt="" class="size-14 rounded-md object-cover" />
      </button>
      <img
        v-else-if="getPreviewThumbnail(file.name, file)"
        :src="getPreviewThumbnail(file.name, file)"
        alt=""
        class="size-14 shrink-0 rounded-md object-cover"
      />
      <span class="min-w-0 flex-1 truncate font-medium">{{ file.name }}</span>
      <Button
        v-if="canEditPhoto(file)"
        type="button"
        variant="outline"
        size="sm"
        class="h-7 px-2 text-xs"
        @click="editAttachment(index)"
      >
        <CropIcon class="size-3.5" />{{ t("photo.edit") }}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        class="size-7 shrink-0"
        :aria-label="t('board.removeAttachment')"
        @click="removeFromList(index)"
      >
        <XIcon class="size-3.5" />
      </Button>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { CropIcon, XIcon } from "lucide-vue-next"
import { useNuboWriteContext } from "~/providers/contexts/write"

const { t } = useI18n()
const { canEditPhoto } = usePhotoEditor()
const { attaches, editAttachment, getPreviewThumbnail, removeFromList } = useNuboWriteContext()
</script>
