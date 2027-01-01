<template>
  <!-- 게시판이 정한 추가 입력 항목과 투표 -->
  <section v-if="editor.fields.length" class="grid gap-4 sm:grid-cols-2">
    <div v-for="field in fields" :key="field.uid" class="min-w-0 space-y-1.5" :class="field.wide && 'sm:col-span-2'">
      <Label :for="`field-${field.uid}`" class="text-xs font-medium text-muted-foreground">
        {{ field.name }}<span v-if="field.required" class="text-destructive" aria-hidden="true">*</span>
      </Label>
      <div v-if="field.kind === 'checkbox'" :id="`field-${field.uid}`" role="group" :aria-label="field.name" class="flex flex-wrap gap-x-4 gap-y-2 py-1">
        <label v-for="option in field.options" :key="option" class="inline-flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" class="size-4 accent-primary" :checked="pickedOf(field.uid).includes(option)" @change="toggle(field, option)" /> {{ option }}
        </label>
      </div>
      <select v-else-if="field.kind === 'select'" :id="`field-${field.uid}`" v-model="editor.fieldValues[field.uid]" :required="field.required" :class="SELECT">
        <option :value="undefined">{{ field.required ? t("extra.choose") : t("extra.none") }}</option>
        <option v-for="option in field.options" :key="option" :value="option">{{ option }}</option>
      </select>
      <Textarea v-else-if="field.kind === 'textarea'" :id="`field-${field.uid}`" v-model="editor.fieldValues[field.uid]" :placeholder="field.hint" maxlength="2000" rows="3" />
      <Input v-else :id="`field-${field.uid}`" v-model="editor.fieldValues[field.uid]" :type="TYPES[field.kind]" step="any" :placeholder="field.hint" maxlength="2000" class="h-9" />
      <p v-if="field.hint && (field.kind === 'checkbox' || field.kind === 'select')" class="text-xs text-muted-foreground">{{ field.hint }}</p>
    </div>
  </section>

  <section v-if="!editor.config.anonymous">
    <Button v-if="!editor.poll" type="button" variant="outline" size="sm" class="h-8 gap-1.5 text-xs" @click="editor.poll = emptyPoll()">
      <ChartBarIcon class="size-3.5" /> {{ t("extra.pollAdd") }}
    </Button>
    <div v-else class="space-y-3 rounded-xl border border-border/80 p-4">
      <div class="flex items-center justify-between gap-3">
        <h3 class="text-sm font-semibold">{{ t("extra.poll") }}</h3>
        <Button type="button" variant="ghost" size="sm" class="h-8 text-xs text-muted-foreground" @click="editor.poll = null">{{ t("extra.pollRemove") }}</Button>
      </div>
      <p v-if="isLocked" class="text-xs text-muted-foreground">{{ t("extra.pollLocked") }}</p>
      <Input v-model="editor.poll.question" :aria-label="t('extra.pollQuestion')" :placeholder="t('extra.pollQuestionHint')" :disabled="isLocked" maxlength="150" class="h-9" />
      <div v-for="(_, index) in editor.poll.choices" :key="index" class="flex items-center gap-2">
        <Input v-model="editor.poll.choices[index]" :aria-label="t('extra.pollChoice', { index: index + 1 })" :placeholder="t('extra.pollChoice', { index: index + 1 })" :disabled="isLocked" maxlength="150" class="h-9" />
        <Button
          v-if="!isLocked && editor.poll.choices.length > POLL_CHOICES.min"
          type="button"
          variant="ghost"
          size="icon"
          class="size-9 shrink-0 text-muted-foreground"
          :aria-label="t('extra.pollChoiceRemove', { index: index + 1 })"
          @click="editor.poll.choices.splice(index, 1)"
        >
          <XIcon class="size-4" />
        </Button>
      </div>
      <Button v-if="!isLocked && editor.poll.choices.length < POLL_CHOICES.max" type="button" variant="ghost" size="sm" class="h-8 gap-1.5 text-xs" @click="editor.poll.choices.push('')">
        <PlusIcon class="size-3.5" /> {{ t("extra.pollChoiceAdd") }}
      </Button>
      <div class="grid gap-4 sm:grid-cols-2">
        <div class="space-y-1.5">
          <Label for="poll-max" class="text-xs font-medium text-muted-foreground">{{ t("extra.pollMaxLabel") }}</Label>
          <Input id="poll-max" v-model.number="editor.poll.max" type="number" min="1" :max="editor.poll.choices.length" :disabled="isLocked" class="h-9" />
        </div>
        <div class="space-y-1.5">
          <Label for="poll-ends" class="text-xs font-medium text-muted-foreground">{{ t("extra.pollEndsLabel") }}</Label>
          <Input id="poll-ends" v-model="ends" type="datetime-local" class="h-9" />
          <p class="text-xs text-muted-foreground">{{ t("extra.pollEndsHint") }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ChartBarIcon, PlusIcon, XIcon } from "lucide-vue-next"
import { emptyPoll, POLL_CHOICES, type BoardField } from "~/types/extra"

const SELECT = "h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
const TYPES: Record<string, string> = { number: "number", url: "url", email: "email", date: "date" }

const { t } = useI18n()
const editor = useEditorStore()
const isLocked = computed(() => editor.savedPoll === "voted")
const fields = computed(() =>
  editor.fields.map((field) => ({
    ...field,
    name: recoverChars(field.name),
    hint: recoverChars(field.hint),
    options: field.options.map(recoverChars),
    wide: field.kind === "textarea" || field.kind === "checkbox",
  })),
)

const pickedOf = (uid: number) => editor.fieldValues[uid]?.split("\n").filter(Boolean) ?? []
const toggle = (field: BoardField, option: string) => {
  const picked = pickedOf(field.uid)
  const next = picked.includes(option) ? picked.filter((item) => item !== option) : field.options.filter((item) => item === option || picked.includes(item))
  editor.fieldValues[field.uid] = next.join("\n")
}

// datetime-local은 시간대가 없는 지역 시각을 쓴다.
const ends = computed({
  get: () => {
    if (!editor.poll?.ends) return ""
    const date = new Date(editor.poll.ends)
    return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
  },
  set: (value: string) => {
    if (editor.poll) editor.poll.ends = value ? new Date(value).getTime() || 0 : 0
  },
})
</script>
