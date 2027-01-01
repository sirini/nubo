<template>
  <div class="space-y-2.5">
    <Label :for="id" class="text-xs font-medium text-muted-foreground">{{ t("board.tags") }}</Label>
    <div class="flex gap-2">
      <Input
        :id="id"
        v-model="tag"
        :placeholder="t('board.tagPlaceholder')"
        enterkeyhint="done"
        @keydown="handleTagKeydown"
        @beforeinput="handleTagBeforeInput"
        @paste="handleTagPaste"
      />
      <Button type="button" variant="outline" @click="addTag">{{ t("board.addTag") }}</Button>
    </div>
    <div v-if="tags.length" class="flex flex-wrap gap-1.5">
      <Badge
        v-for="(item, index) in tags"
        :key="`${item}-${index}`"
        variant="secondary"
        class="gap-1 font-normal"
      >
        #{{ item }}
        <button
          type="button"
          class="cursor-pointer"
          :aria-label="t('board.removeTagAria', { tag: item })"
          @click="removeTag(index)"
        >
          <XIcon class="size-3" />
        </button>
      </Badge>
    </div>
  </div>
</template>

<script setup lang="ts">
import { XIcon } from "lucide-vue-next"
import { useNuboWriteContext } from "~/providers/contexts/write"

const { t } = useI18n()
const id = useId()
const { addTag, removeTag, tag, tags } = useNuboWriteContext()

const handleTagKeydown = (event: KeyboardEvent) => {
  if (event.isComposing || event.keyCode === 229) return
  if (event.key === "Enter" || event.key === "," || event.key === " ") {
    event.preventDefault()
    addTag()
  }
}

const handleTagBeforeInput = (event: InputEvent) => {
  if (event.isComposing || event.inputType !== "insertText") return
  if (event.data === "," || event.data === " ") {
    event.preventDefault()
    addTag()
  }
}

const handleTagPaste = (event: ClipboardEvent) => {
  const pasted = event.clipboardData?.getData("text/plain")
  if (!pasted || !/[,\s]/.test(pasted)) return
  event.preventDefault()
  const input = event.target as HTMLInputElement
  const start = input.selectionStart ?? input.value.length
  const end = input.selectionEnd ?? start
  tag.value = input.value.slice(0, start) + pasted + input.value.slice(end)
  addTag()
}
</script>
