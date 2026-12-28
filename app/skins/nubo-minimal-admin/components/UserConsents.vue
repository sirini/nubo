<template>
  <section v-if="consent" class="mt-10 border-t pt-6">
    <h3 class="font-semibold">동의 기록</h3>
    <p class="mt-1 text-sm leading-6 text-muted-foreground">
      연락받을 메일: {{ consent.contactEmail || "따로 정하지 않음" }}<template v-if="consent.blocked">. 이 회원에게는 알림과 소식 메일이 가지 않습니다</template>
    </p>
    <ConsentHistory v-if="consent.history.length" class="mt-3 max-w-xl" :items="consent.history" />
    <p v-else class="mt-3 text-sm text-muted-foreground">남은 기록이 없습니다. 동의 기록을 남기기 전에 가입한 회원입니다.</p>
  </section>
</template>

<script setup lang="ts">
import ConsentHistory from "~/components/consent/ConsentHistory.vue"
import type { ConsentState } from "~/types/consent"

const props = defineProps<{ userUid: number }>()
const { loadUserConsent } = useAdmin()
const consent = ref<ConsentState | null>(null)
onMounted(async () => {
  const response = await loadUserConsent(props.userUid).catch(() => null)
  consent.value = response?.success ? response.result : null
})
</script>
