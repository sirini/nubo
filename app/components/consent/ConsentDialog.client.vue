<template>
  <Dialog :open="open" @update:open="(next) => !next && later()">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>{{ isWelcome ? t("consent.welcomeTitle", { site }) : t("consent.changedTitle") }}</DialogTitle>
        <DialogDescription>{{ isWriting ? t("consent.writeDesc") : isWelcome ? t("consent.welcomeDesc") : t("consent.changedDesc") }}</DialogDescription>
      </DialogHeader>
      <ConsentFields v-model="answers" :ask-age="isWelcome" :ask-newsletter="askNewsletter" />
      <DialogFooter>
        <Button type="button" variant="outline" @click="later">{{ t("consent.later") }}</Button>
        <Button type="button" :disabled="saving || !answers.terms || (isWelcome && !answers.age14)" @click="agree">
          <Spinner v-if="saving" />{{ isWelcome ? t("consent.agreeStart") : t("consent.agree") }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { useSessionStorage } from "@vueuse/core"
import { toast } from "vue-sonner"
import type { ConsentAnswers, ConsentItem } from "~/types/consent"
import ConsentFields from "./ConsentFields.vue"

// 소셜 로그인으로 막 가입한 회원의 첫 동의와, 중요한 약관 변경 뒤의 재동의.
// 로그인하고 글을 읽는 일은 막지 않는다. 미뤘다면 글을 쓸 때 다시 묻는다.
const { t } = useI18n()
const route = useRoute()
const site = useRuntimeConfig().public.title
const { state, needsAgreement, load, save } = useConsent()
const { legal, newsletterIntro } = useSiteNotices()
const auth = useAuthStore()
const answers = ref<ConsentAnswers>({ terms: false, age14: false, newsletter: false })
// 미루면 이번 방문 동안은 새로 고쳐도 다시 띄우지 않는다.
const postponed = useSessionStorage("nubo-consent-later", false)
const saving = ref(false)

const isWelcome = computed(() => !state.value?.latest.terms)
const askNewsletter = computed(() => !!newsletterIntro.value && !state.value?.latest.newsletter)
const isWriting = computed(() => /^\/board\/[^/]+\/write$/.test(route.path))
const isPolicy = computed(() => /^\/(terms|privacy|disclaimer|auth|delete-account)(\/|$)/.test(route.path))
// 중요한 변경은 글을 쓸 때만 묻는다. 알림은 안내 카드가 한다.
const open = computed(
  () => needsAgreement.value && !isPolicy.value && !saving.value && (isWriting.value || (isWelcome.value && !postponed.value)),
)

const later = async () => {
  postponed.value = true
  if (isWriting.value) await navigateTo(route.path.replace(/\/write$/, ""))
}

const agree = async () => {
  saving.value = true
  const items: ConsentItem[] = [
    { kind: "terms", version: legal("terms").current.version, granted: true },
    { kind: "privacy", version: legal("privacy").current.version, granted: true },
  ]
  if (isWelcome.value) items.push({ kind: "age14", granted: true })
  if (askNewsletter.value) items.push({ kind: "newsletter", granted: answers.value.newsletter })
  try {
    const response = await save(items, isWriting.value ? "write" : "welcome")
    if (!response.success) throw new Error(response.error)
    toast.success(t("consent.saved"))
  } catch {
    toast.error(t("consent.saveFailed"))
  } finally {
    saving.value = false
  }
}

watch(
  () => auth.user.uid,
  () => {
    answers.value = { terms: false, age14: false, newsletter: false }
    if (auth.isLoggedIn && !state.value) load().catch(() => undefined)
  },
  { immediate: true },
)
</script>
