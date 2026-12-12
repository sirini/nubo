<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle class="flex items-center gap-2">
          <YoutubeIcon class="size-4" />
          YouTube 동영상 삽입
        </DialogTitle>
        <DialogDescription>
          YouTube 주소(일반 영상, 짧은 링크, Shorts)를 입력하면 본문에 반응형 플레이어로 삽입됩니다.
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
            <Label for="nubo-youtube-start">시작 시간 (초, 선택)</Label>
            <Input
              id="nubo-youtube-start"
              v-model="startSeconds"
              type="number"
              min="0"
              placeholder="0"
            />
          </div>
          <div class="space-y-1.5">
            <Label for="nubo-youtube-size">기본 너비</Label>
            <Select v-model="widthPreset">
              <SelectTrigger id="nubo-youtube-size" class="w-full cursor-pointer">
                <SelectValue placeholder="너비 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="640">표준 (640px)</SelectItem>
                  <SelectItem value="800">넓게 (800px)</SelectItem>
                  <SelectItem value="960">와이드 (960px)</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" class="cursor-pointer" @click="close">
            취소
          </Button>
          <Button type="submit" class="cursor-pointer">삽입</Button>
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
    errorMessage.value = "올바른 YouTube URL을 입력해 주세요."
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
