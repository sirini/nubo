<template>
  <section class="border-t p-4 sm:p-6">
    <h3 class="font-semibold">글 양식</h3>
    <p class="mt-1 text-sm text-muted-foreground">
      새 글을 쓸 때 본문에 미리 채워 둘 내용입니다. 질문이나 후기처럼 꼭 적을 것이 정해진 게시판에 좋습니다. 비우고 저장하면 양식을 쓰지 않습니다.
    </p>
    <Textarea v-model="content" class="mt-4" aria-label="글 양식" rows="8" placeholder="기종:&#10;증상:&#10;해 본 일:" />
    <p class="mt-2 text-xs text-muted-foreground">한 줄이 한 문단이 됩니다. 굵은 글씨나 제목이 필요하면 HTML로 적어 주세요. 예: &lt;h3&gt;증상&lt;/h3&gt;</p>
    <div class="mt-4 flex justify-end"><Button type="button" :disabled="isSaving" @click="save">양식 저장</Button></div>
  </section>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import { templateFromText, templateToText } from "~/utils/postTemplate"

const props = defineProps<{ boardUid: number }>()
const { t } = useI18n()
const { loadTemplate, saveTemplate } = usePostTools()
const content = ref("")
const isSaving = ref(false)

onMounted(async () => {
  try {
    const response = await loadTemplate(props.boardUid)
    if (response.success) content.value = templateToText(response.result ?? "")
  } catch (e) {
    toast.error(apiErrorText(e, t))
  }
})
const save = async () => {
  isSaving.value = true
  try {
    const response = await saveTemplate(props.boardUid, templateFromText(content.value))
    if (!response.success) return void toast.error(apiErrorText(response.error, t))
    content.value = templateToText(response.result ?? "")
    toast.success(content.value ? "글 양식을 저장했습니다" : "글 양식을 지웠습니다")
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    isSaving.value = false
  }
}
</script>
