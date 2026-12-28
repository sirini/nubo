<template>
  <section class="mx-auto w-full max-w-lg px-4 py-14 sm:py-20">
    <h1 class="nubo-page-title text-2xl font-semibold">{{ t("consent.newsletterTitle") }}</h1>
    <ClientOnly>
      <p v-if="loading" class="mt-6"><Spinner /></p>
      <template v-else-if="granted === null">
        <p class="mt-4 leading-7">{{ t("consent.linkInvalid") }}</p>
        <Button class="mt-6" as-child>
          <NuxtLink :to="auth.isLoggedIn ? `/user/${auth.user.uid}` : '/auth/login'">{{ auth.isLoggedIn ? t("consent.openProfile") : t("auth.goToLogin") }}</NuxtLink>
        </Button>
      </template>
      <template v-else>
        <p class="mt-4 leading-7">{{ granted ? t("consent.linkOn") : enabled ? newsletterIntro || t("consent.linkOff") : t("consent.linkOff") }}</p>
        <p class="mt-2 text-sm leading-6 text-muted-foreground">{{ t("consent.newsletterDetail") }}</p>
        <Button v-if="granted || enabled" class="mt-6" :disabled="saving" :variant="granted ? 'outline' : 'default'" @click="change(!granted)">
          <Spinner v-if="saving" />{{ granted ? t("consent.unsubscribe") : t("consent.yesPlease") }}
        </Button>
        <p v-if="done" role="status" class="mt-5 text-sm">{{ done }}</p>
      </template>
    </ClientOnly>
  </section>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"

// 메일 속 링크로 여는 화면. 메일 검사 프로그램이 링크를 미리 열어도 바뀌지 않도록 단추를 눌러야 저장한다.
const { t } = useI18n()
const route = useRoute()
const auth = useAuthStore()
const { newsletterIntro } = useSiteNotices()
const { loadByToken, saveByToken } = useConsent()
const { newsletterToast } = useNewsletterToast()
const token = computed(() => String(route.query.token || ""))
const loading = ref(true)
const saving = ref(false)
const enabled = ref(false)
const granted = ref<boolean | null>(null)
const done = ref("")

const change = async (next: boolean) => {
  saving.value = true
  const response = await saveByToken(token.value, next).catch(() => null)
  saving.value = false
  if (!response?.success) return void toast.error(t("consent.saveFailed"))
  granted.value = next
  done.value = newsletterToast(next)
}

onMounted(async () => {
  const response = token.value ? await loadByToken(token.value).catch(() => null) : null
  if (response?.success) {
    granted.value = response.result.granted
    enabled.value = response.result.enabled
  }
  loading.value = false
})
useHead({ title: () => t("consent.newsletterTitle"), meta: [{ name: "robots", content: "noindex" }, { name: "referrer", content: "no-referrer" }] })
</script>
