<template>
  <Button variant="outline" size="sm" class="cursor-pointer sm:size-default" :disabled="isBusy" @click="isAsking = true">
    <DownloadIcon class="size-4" /><span>{{ isBusy ? "만드는 중" : "엑셀로 받기" }}</span>
  </Button>
  <CommonVConfirmDialog
    v-model="isAsking"
    title="회원 목록 내려받기"
    desc="모든 회원의 메일 주소, 이름, 레벨, 가입일, 소식 받기 동의가 담긴 엑셀 파일을 받습니다. 개인정보이므로 꼭 필요한 일에만 쓰고, 다 쓴 뒤에는 지워 주세요. 내려받은 사실은 관리자 감사 기록에 남습니다."
    cancel-text="취소"
    confirm-text="내려받기"
    @confirm="download"
  />
</template>

<script setup lang="ts">
import { DownloadIcon } from "lucide-vue-next"
import { toast } from "vue-sonner"

const { t } = useI18n()
const { downloadMembers } = useSiteAdmin()
const isAsking = ref(false)
const isBusy = ref(false)
const download = async () => {
  isBusy.value = true
  try {
    const { file, name } = await downloadMembers()
    const url = URL.createObjectURL(file)
    const link = document.createElement("a")
    link.href = url
    link.download = name
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  } catch (e) {
    toast.error(apiErrorText(e, t))
  } finally {
    isBusy.value = false
  }
}
</script>
