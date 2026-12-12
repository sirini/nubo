<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle class="flex items-center gap-2">
          <YoutubeIcon class="size-4" />
          {{ t("editor.insertYoutube") }}
        </DialogTitle>
        <DialogDescription>
          {{ t("editor.youtubeDesc") }}
        </DialogDescription>
      </DialogHeader>

      <form class="space-y-4" @submit.prevent="submit">
        <div class="space-y-1.5">
          <Label for="nubo-youtube-url">YouTube URL</Label>
          <Input
            id="nubo-youtube-url"
            v-model="url"
            type="url"
            placeholder="https://www.youtube.com/watch?v=..."
            autocomplete="off"
            required
          />
          <p v-if="errorMessage" class="text-xs text-destructive">{{ errorMessage }}</p>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="space-y-1.5">
            <Label for="nubo-youtube-start">{{ t("editor.youtubeStartLabel") }}</Label>
            <Input
              id="nubo-youtube-start"
              v-model="startSeconds"
              type="number"
              min="0"
              placeholder="0"
            />
          </div>
          <div class="space-y-1.5">
            <Label for="nubo-youtube-size">{{ t("editor.youtubeWidthLabel") }}</Label>
            <Select v-model="widthPreset">
              <SelectTrigger id="nubo-youtube-size" class="w-full cursor-pointer">
                <SelectValue :placeholder="t('editor.youtubeWidthPlaceholder')" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="640">{{ t("editor.youtubeWidthStandard") }}</SelectItem>
                  <SelectItem value="800">{{ t("editor.youtubeWidthLarge") }}</SelectItem>
                  <SelectItem value="960">{{ t("editor.youtubeWidthWide") }}</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" class="cursor-pointer" @click="close">
            {{ t("common.cancel") }}
          </Button>
          <Button type="submit" class="cursor-pointer">{{ t("editor.insert") }}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import type { Editor } from "@tiptap/vue-3"
import { Youtube as YoutubeIcon } from "lucide-vue-next"

const props = defineProps<{ open: boolean; editor: Editor }>()
const emit = defineEmits<{ (e: "update:open", value: boolean): void }>()
const { t } = useI18n()

const url = ref("")
const startSeconds = ref("")
const widthPreset = ref("640")
const errorMessage = ref("")

const isValidYoutubeUrl = (raw: string) => {
  try {
    const parsed = new URL(raw.trim())
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase()
    return (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtu.be" ||
      host === "youtube-nocookie.com"
    )
  } catch {
    return false
  }
}

const close = () => {
  errorMessage.value = ""
  emit("update:open", false)
}

const submit = () => {
  const trimmed = url.value.trim()
  if (!isValidYoutubeUrl(trimmed)) {
    errorMessage.value = t("editor.invalidYoutubeUrl")
    return
  }

  const width = Number(widthPreset.value) || 640
  const height = Math.round((width * 9) / 16)
  const start = Math.max(0, Number(startSeconds.value) || 0)

  props.editor.commands.setYoutubeVideo({
    src: trimmed,
    width,
    height,
    start,
  })

  url.value = ""
  startSeconds.value = ""
  errorMessage.value = ""
  emit("update:open", false)
}
</script>
