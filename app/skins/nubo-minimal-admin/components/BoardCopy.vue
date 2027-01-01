<template>
  <section class="border-t p-4 sm:p-6">
    <h3 class="font-semibold">같은 설정으로 새 게시판 만들기</h3>
    <p class="mt-1 text-sm text-muted-foreground">저장해 둔 설정, 분류, 글 양식, 추가 입력 항목, 규칙을 그대로 가져옵니다. 글은 가져오지 않습니다.</p>
    <form class="mt-4 flex flex-wrap gap-2" @submit.prevent="copy">
      <Input v-model.trim="id" aria-label="새 게시판 ID" placeholder="새 게시판 ID" pattern="\w{2,30}" title="영문 소문자, 숫자, 밑줄로 2글자 이상 30글자 이하" maxlength="30" required class="h-9 min-w-40 flex-1" />
      <Input v-model.trim="name" aria-label="새 게시판 이름" placeholder="새 게시판 이름" maxlength="20" required class="h-9 min-w-40 flex-1" />
      <Button type="submit" variant="outline" :disabled="isCopying">새로 만들기</Button>
    </form>
  </section>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"

const props = defineProps<{ boardUid: number }>()
const emit = defineEmits<{ copied: [id: string] }>()
const { t } = useI18n()
const { copyBoard } = usePostTools()
const id = ref("")
const name = ref("")
const isCopying = ref(false)
const copy = async () => {
  isCopying.value = true
  try {
    const response = await copyBoard(props.boardUid, id.value, name.value)
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    toast.success(`새 게시판을 만들었습니다: ${name.value}`)
    emit("copied", id.value)
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    isCopying.value = false
  }
}
</script>
