<template>
  <Card v-if="settings">
    <CardHeader class="border-b">
      <CardTitle class="text-base">소식 메일</CardTitle>
      <CardDescription>
        받겠다고 한 회원 {{ settings.subscribers.toLocaleString() }}명<template v-if="settings.blocked">, 메일이 닿지 않아 뺀 회원 {{ settings.blocked.toLocaleString() }}명</template>
      </CardDescription>
    </CardHeader>
    <CardContent class="space-y-5 pt-6 text-sm leading-6">
      <div class="flex items-start justify-between gap-4">
        <div>
          <Label for="newsletter-enabled">회원에게 소식 받기를 물어보기</Label>
          <p class="text-xs leading-5 text-muted-foreground">
            가입 화면, 첫 화면의 안내, 프로필에서 고를 수 있습니다. 새 개인정보처리방침을 시행한 뒤부터 보입니다.
          </p>
        </div>
        <Switch id="newsletter-enabled" v-model="form.newsletterEnabled" />
      </div>
      <div class="space-y-1.5">
        <Label for="newsletter-intro">안내 문구</Label>
        <Input id="newsletter-intro" v-model="form.newsletterIntro" maxlength="100" />
        <p class="text-xs leading-5 text-muted-foreground">
          얼마나 자주, 무엇을 보내는지 한 문장으로 적어 주세요. 회원이 고를 때 본 문구를 동의 기록에 함께 남깁니다.
        </p>
      </div>
      <div class="flex items-start justify-between gap-4">
        <div>
          <Label for="apple-relay">애플 가리기 메일로도 보내기</Label>
          <p class="text-xs leading-5 text-muted-foreground">
            애플 개발자 계정에 보내는 도메인을 등록한 뒤에 켜세요. 등록하지 않으면 메일이 되돌아옵니다.
          </p>
        </div>
        <Switch id="apple-relay" v-model="form.appleRelayReady" />
      </div>
      <p v-if="settings.suppressionError" class="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-xs leading-5">
        메일이 되돌아온 주소 목록을 Resend에서 읽지 못했습니다.
          {{ /restrict|only send/i.test(settings.suppressionError) ? "발송 전용 API 키는 이 목록을 읽을 수 없으니 전체 권한 키로 바꿔 주세요." : "한 시간 뒤에 다시 읽어 봅니다." }}
        <span class="mt-1 block break-words text-muted-foreground">{{ settings.suppressionError }}</span>
      </p>
      <Button :disabled="busy" @click="saveNewsletter">저장</Button>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import type { AdminNoticeSettings } from "~/types/consent"

const { loadNoticeSettings, saveNoticeSettings } = useAdmin()
const settings = ref<AdminNoticeSettings | null>(null)
const form = reactive({ newsletterEnabled: false, newsletterIntro: "", appleRelayReady: false })
const busy = ref(false)

const apply = (value: AdminNoticeSettings) => {
  settings.value = value
  form.newsletterEnabled = value.newsletterEnabled
  form.newsletterIntro = value.newsletterIntro
  form.appleRelayReady = value.appleRelayReady
}
const saveNewsletter = async () => {
  busy.value = true
  const response = await saveNoticeSettings({ ...form }).catch(() => null)
  busy.value = false
  if (!response?.success) return void toast.error("저장하지 못했습니다. 입력한 내용을 확인해 주세요.")
  apply(response.result)
  toast.success("소식 메일 설정을 저장했습니다")
}

onMounted(async () => {
  const response = await loadNoticeSettings().catch(() => null)
  if (response?.success) apply(response.result)
})
</script>
