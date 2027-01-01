<template>
  <component :is="skin" v-if="skin && view" :key="view" :title="title" :close-label="t('common.close')" @close="close">
    <template v-if="view === 'policy' && policy">
      <p v-if="policy.effective">{{ appliesFrom(policy) }}</p>
      <!-- 처음 온 손님의 휴대전화 화면을 덜 가리도록 자세한 문장은 문서에서 보게 한다. -->
      <ul class="mt-2 space-y-1" :class="!auth.isLoggedIn && 'max-sm:hidden'">
        <li v-for="item in policy.documents" :key="item.kind">{{ sentence(item) }}</li>
      </ul>
      <p class="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        <NuxtLink
          v-for="item in policy.documents"
          :key="item.kind"
          :to="`/${item.kind}?version=${item.version}`"
          class="underline underline-offset-4"
        >{{ t("consent.viewDocument", { name: t(`legal.${item.kind}`) }) }}</NuxtLink>
      </p>
    </template>
    <template v-else-if="view === 'newsletter'">
      <p>{{ newsletterIntro }}</p>
      <p class="mt-1.5 text-xs leading-5 opacity-75">{{ t("consent.newsletterDetail") }}</p>
    </template>
    <template v-else>
      <p>{{ t("consent.contactNeeded") }}</p>
      <ContactEmail class="mt-3" @done="closeContact" />
    </template>

    <template v-if="view !== 'contact'" #actions>
      <template v-if="view === 'policy'">
        <Button type="button" size="sm" :disabled="saving" @click="acknowledge">{{ t("consent.acknowledge") }}</Button>
      </template>
      <template v-else>
        <Button type="button" size="sm" variant="outline" :disabled="saving" @click="answer(false)">{{ t("consent.noThanks") }}</Button>
        <Button type="button" size="sm" :disabled="saving" @click="answer(true)">{{ t("consent.yesPlease") }}</Button>
      </template>
    </template>
  </component>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import type { ConsentItem } from "~/types/consent"
import { kstDate, type LegalKind } from "~/utils/legalVersions"
import { canAskNewsletter, noticeAllowed, type PolicyNotice, pickPolicyNotice, seenByMember } from "~/utils/siteNotice"
import ContactEmail from "./ContactEmail.vue"

// 화면 한쪽에 한 번에 하나만 띄우는 안내. 내용은 여기서 정하고, 모양은 레이아웃 스킨의 Notice.vue가 그린다.
const SEEN_KEY = "nubo-policy-seen"
const SNOOZE_KEY = "nubo-newsletter-later"
const SNOOZE_DAYS = 14

const { t, locale } = useI18n()
const route = useRoute()
const auth = useAuthStore()
const { settings: skins } = useSkins()
const { settings, legal, newsletterIntro } = useSiteNotices()
const { state, needsAgreement, load, save } = useConsent()
const offer = useNewsletterOffer()
const saving = ref(false)
const asking = ref(false)
const contact = ref(false)

const modules = import.meta.glob("~/skins/*/Notice.vue")
const skin = getSkin(modules, () => skins.value.layout, "nubo-minimal-layout")

const read = <T,>(key: string, fallback: T): T => {
  try {
    return (JSON.parse(localStorage.getItem(key) ?? "null") as T) ?? fallback
  } catch {
    return fallback
  }
}
const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // 저장할 수 없으면 이번 방문 동안만 닫힌다.
  }
}
const seenHere = ref(read<Partial<Record<LegalKind, string>>>(SEEN_KEY, {}))
const snoozedAt = ref(read<number>(SNOOZE_KEY, 0))

const policy = computed(() => {
  if (auth.isLoggedIn && !state.value) return null
  const seen = state.value ? seenByMember(state.value.latest) : seenHere.value
  return pickPolicyNotice({ terms: legal("terms"), privacy: legal("privacy") }, settings.value.schedule, seen, kstDate())
})
const appliesFrom = ({ effective, started }: { effective: string; started: boolean }) =>
  t(started ? "consent.policyStarted" : "consent.policyUpcoming", {
    date: new Intl.DateTimeFormat(locale.value, { month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(effective)),
  })
// 시행일이 서로 다르면 문서마다 날짜를 붙인다.
const sentence = (item: PolicyNotice["documents"][number]) =>
  [item.notice?.[locale.value === "en" ? "en" : "ko"], !policy.value?.effective && appliesFrom(item)].filter(Boolean).join(" ")
const newsletter = computed(() => {
  if (!state.value || !newsletterIntro.value || !canAskNewsletter(state.value.latest.newsletter, Date.now())) return false
  if (asking.value || offer.value) return true
  // 아무 화면에서나 묻지 않고 첫 화면에서만 묻는다.
  return route.path === "/" && Date.now() - snoozedAt.value > SNOOZE_DAYS * 24 * 60 * 60 * 1000
})
const view = computed(() => {
  // 약관 동의 창이 필요한 회원에게는 두 가지를 겹쳐 묻지 않는다.
  if (!noticeAllowed(route.path) || (auth.isLoggedIn && needsAgreement.value && !state.value?.latest.terms)) return null
  if (contact.value) return "contact"
  if (policy.value) return "policy"
  return newsletter.value ? "newsletter" : null
})
const title = computed(() =>
  view.value === "policy"
    ? policy.value!.documents.length > 1
      ? t(policy.value!.started ? "consent.policyTitleStarted" : "consent.policyTitle")
      : t("consent.policyTitleOne", { name: t(`legal.${policy.value!.documents[0]!.kind}`) })
    : view.value === "newsletter"
      ? t("consent.newsletterTitle")
      : t("consent.contactTitle"),
)

const acknowledge = async () => {
  if (!policy.value) return
  const { documents } = policy.value
  if (!auth.isLoggedIn) {
    seenHere.value = { ...seenHere.value, ...Object.fromEntries(documents.map((item) => [item.kind, item.version])) }
    write(SEEN_KEY, seenHere.value)
    return
  }
  const items: ConsentItem[] = documents.map((item) => ({
    kind: item.kind === "terms" ? "terms_seen" : "privacy",
    version: item.version,
    granted: true,
  }))
  if (await submit(items, "notice")) asking.value = true
}

const answer = async (granted: boolean) => {
  if (!(await submit([{ kind: "newsletter", granted }], asking.value ? "notice" : "card"))) return
  offer.value = false
  asking.value = false
  if (granted && state.value?.blocked) contact.value = true
  else toast.success(newsletterToast(granted))
}

const { newsletterToast } = useNewsletterToast()
const submit = async (items: ConsentItem[], source: "notice" | "card") => {
  saving.value = true
  const response = await save(items, source).catch(() => null)
  saving.value = false
  if (!response?.success) toast.error(t("consent.saveFailed"))
  return !!response?.success
}

const closeContact = () => {
  contact.value = false
}
const close = () => {
  if (view.value === "policy") return void acknowledge()
  if (view.value === "contact") return closeContact()
  // 고르지 않고 닫으면 거절로 남기지 않고 한동안만 묻지 않는다.
  offer.value = false
  asking.value = false
  snoozedAt.value = Date.now()
  write(SNOOZE_KEY, snoozedAt.value)
}

watch(
  () => auth.user.uid,
  () => {
    contact.value = false
    asking.value = false
    if (auth.isLoggedIn && !state.value) load().catch(() => undefined)
  },
  { immediate: true },
)
</script>
