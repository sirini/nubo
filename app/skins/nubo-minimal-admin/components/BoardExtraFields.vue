<template>
  <section class="border-t p-4 sm:p-6">
    <h3 class="font-semibold">추가 입력 항목</h3>
    <p class="mt-1 text-sm text-muted-foreground">
      글을 쓸 때 제목과 본문 말고 더 받을 것을 정합니다. 적은 값은 본문 위에 표로 나옵니다. 항목을 지우면 글에 적어 둔 값도 함께 지워집니다.
    </p>
    <div v-for="(field, index) in fields" :key="field.uid || `new-${index}`" class="mt-4 space-y-2 rounded-lg border p-3">
      <div class="flex flex-wrap items-center gap-2">
        <Input v-model="field.name" aria-label="항목 이름" placeholder="항목 이름" maxlength="60" class="h-9 min-w-40 flex-1" />
        <select v-model="field.kind" aria-label="항목 종류" class="h-9 rounded-md border border-input bg-background px-3 text-sm">
          <option v-for="kind in FIELD_KINDS" :key="kind" :value="kind">{{ KIND_NAMES[kind] }}</option>
        </select>
        <label class="inline-flex cursor-pointer items-center gap-2 text-sm"><Checkbox v-model="field.required" /> 꼭 적기</label>
        <Button type="button" variant="ghost" size="icon" class="size-9" aria-label="위로" :disabled="index === 0" @click="moveUp(index)"><ArrowUpIcon class="size-4" /></Button>
        <Button type="button" variant="ghost" size="icon" class="size-9 text-destructive" :aria-label="`${field.name || '새 항목'} 지우기`" @click="fields.splice(index, 1)"><XIcon class="size-4" /></Button>
      </div>
      <Input v-model="field.hint" aria-label="도움말" placeholder="적는 사람에게 보여 줄 도움말 (선택)" maxlength="150" class="h-9" />
      <Textarea v-if="field.kind === 'select' || field.kind === 'checkbox'" v-model="field.options" aria-label="보기" placeholder="보기를 한 줄에 하나씩 적어 주세요" rows="4" />
    </div>
    <div class="mt-4 flex justify-between gap-2">
      <Button type="button" variant="outline" :disabled="fields.length >= 20" @click="fields.push({ uid: 0, name: '', kind: 'text', options: '', hint: '', required: false })"><PlusIcon class="size-4" /> 항목 더하기</Button>
      <Button type="button" :disabled="isSaving" @click="save">항목 저장</Button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ArrowUpIcon, PlusIcon, XIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"
import { FIELD_KINDS, type BoardField, type FieldKind } from "~/types/extra"

type FieldForm = Omit<BoardField, "options"> & { options: string }
const KIND_NAMES: Record<FieldKind, string> = {
  text: "한 줄 글",
  textarea: "여러 줄 글",
  number: "숫자",
  url: "웹 주소",
  email: "이메일",
  date: "날짜",
  select: "하나 고르기",
  checkbox: "여러 개 고르기",
}

const props = defineProps<{ boardUid: number }>()
const { t } = useI18n()
const { loadBoardFields, saveBoardFields } = usePostTools()
const fields = ref<FieldForm[]>([])
const isSaving = ref(false)
const show = (saved: BoardField[]) => {
  fields.value = saved.map((field) => ({ ...field, name: recoverChars(field.name), hint: recoverChars(field.hint), options: field.options.map(recoverChars).join("\n") }))
}

onMounted(async () => {
  try {
    const response = await loadBoardFields(props.boardUid)
    if (response.success) show(response.result ?? [])
  } catch (e) {
    toast.error(apiErrorText(e, t))
  }
})
const moveUp = (index: number) => {
  const [field] = fields.value.splice(index, 1)
  if (field) fields.value.splice(index - 1, 0, field)
}
const save = async () => {
  isSaving.value = true
  try {
    const response = await saveBoardFields(props.boardUid, fields.value.map((field) => ({ ...field, options: field.options.split("\n") })))
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    show(response.result)
    toast.success("추가 입력 항목을 저장했습니다")
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    isSaving.value = false
  }
}
</script>
