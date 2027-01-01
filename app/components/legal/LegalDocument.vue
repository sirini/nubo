<template>
  <article class="nubo-legal mx-auto w-full max-w-4xl px-4 py-10 sm:px-8 sm:py-14">
    <header class="border-b border-border pb-7">
      <p class="mb-3 text-sm text-muted-foreground">{{ config.public.title }} · {{ t("legal.servicePolicy") }}</p>
      <h1 class="nubo-legal-title text-2xl font-semibold tracking-tight sm:text-3xl">{{ document.title }}</h1>
      <p v-if="!archived" class="mt-4 leading-7 text-muted-foreground">{{ document.intro }}</p>
      <p class="mt-4 text-sm text-muted-foreground">{{ t("legal.effectiveDate") }}: <time v-if="shown.effective" :datetime="shown.effective">{{ shown.effective }}</time><template v-else>{{ t("legal.unscheduled") }}</template></p>
      <nav :aria-label="t('legal.servicePolicy')" class="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <NuxtLink v-for="item in policies" :key="item.kind" :to="item.path" class="underline underline-offset-4" :aria-current="kind === item.kind ? 'page' : undefined">{{ item.title }}</NuxtLink>
      </nav>
    </header>

    <aside v-if="isUpcoming" role="status" class="my-6 rounded-lg border border-border bg-muted/40 p-4 text-sm leading-6">
      {{ shown.effective ? t("legal.upcomingNotice", { date: shown.effective }) : t("legal.draftNotice") }}
      <NuxtLink :to="basePath" class="underline underline-offset-4">{{ t("legal.viewCurrentDoc") }}</NuxtLink>
    </aside>
    <aside v-else-if="historical" role="status" class="my-6 rounded-lg border border-border bg-muted/40 p-4 text-sm leading-6">
      {{ t("legal.historicalNotice") }}
      <NuxtLink :to="basePath" class="underline underline-offset-4">{{ t("legal.viewCurrentDoc") }}</NuxtLink>
    </aside>
    <aside v-else-if="upcoming" class="my-6 rounded-lg border border-border bg-muted/40 p-4 text-sm leading-6">
      {{ t("legal.upcomingAvailable", { date: upcoming.effective }) }}
      <NuxtLink :to="versionPath(upcoming.version)" class="underline underline-offset-4">{{ t("legal.viewUpcomingDoc") }}</NuxtLink>
    </aside>
    <section v-if="changes.length" class="my-6 text-sm leading-7">
      <h2 class="font-semibold">{{ t("legal.changesTitle") }}</h2>
      <ul class="mt-2 list-disc space-y-1 pl-5">
        <li v-for="change in changes" :key="change">{{ change }}</li>
      </ul>
    </section>
    <template v-if="archived">
      <component :is="archived" />
    </template>
    <template v-else>
      <PrivacyOperations v-if="kind === 'privacy' && !historical" />
      <nav :aria-label="t('legal.tocAria')" class="my-8 rounded-lg border border-border bg-muted/20 p-5">
        <h2 class="mb-3 text-sm font-semibold">{{ t("legal.tocTitle") }}</h2>
        <ol class="grid gap-2 text-sm sm:grid-cols-2">
          <li v-for="(section, index) in document.sections" :key="section.title">
            <a :href="`#legal-section-${index + 1}`" class="text-muted-foreground underline-offset-4 hover:underline">{{ section.title }}</a>
          </li>
          <li><a href="#legal-contact" class="text-muted-foreground hover:underline">{{ t("legal.contactSection") }}</a></li>
          <li><a href="#legal-history" class="text-muted-foreground hover:underline">{{ t("legal.historySection") }}</a></li>
        </ol>
      </nav>
      <div class="divide-y divide-border">
        <section v-for="(section, index) in document.sections" :id="`legal-section-${index + 1}`" :key="section.title" class="scroll-mt-24 py-7">
          <h2 class="mb-4 text-lg font-semibold">{{ section.title }}</h2>
          <p v-for="paragraph in section.paragraphs" :key="paragraph" class="mt-3 break-words text-sm leading-7 sm:text-base sm:leading-8">{{ paragraph }}</p>
        </section>
      </div>
    </template>

    <section id="legal-contact" class="scroll-mt-24 border-t border-border py-7">
      <h2 class="mb-4 text-lg font-semibold">{{ t("legal.contactSection") }}</h2>
      <dl class="grid gap-2 text-sm leading-7 sm:grid-cols-[11rem_1fr]">
        <dt class="text-muted-foreground">{{ t("legal.operatorLabel") }}</dt><dd class="break-words">{{ operator }}</dd>
        <dt class="text-muted-foreground">{{ t("legal.officerLabel") }}</dt><dd class="break-words">{{ config.public.legalOfficer || operator }}</dd>
        <dt class="text-muted-foreground">{{ t("legal.emailLabel") }}</dt><dd class="break-all"><a :href="`mailto:${email}`" class="underline underline-offset-4">{{ email }}</a></dd>
        <template v-if="config.public.legalAddress"><dt class="text-muted-foreground">{{ t("legal.addressLabel") }}</dt><dd>{{ config.public.legalAddress }}</dd></template>
      </dl>
      <div class="mt-5 flex flex-wrap gap-5 text-sm">
        <NuxtLink to="/support" class="underline underline-offset-4">{{ t("nav.support") }}</NuxtLink>
        <NuxtLink to="/delete-account" class="underline underline-offset-4">{{ t("legal.deleteAccountLink") }}</NuxtLink>
      </div>
      <template v-if="kind === 'privacy' && !historical">
        <h3 class="mb-3 mt-7 font-semibold">{{ t("legal.processingDetailsTitle") }}</h3>
        <p v-if="config.public.legalProcessingDetails" class="whitespace-pre-line break-words text-sm leading-7">{{ config.public.legalProcessingDetails }}</p>
        <p v-else class="text-sm leading-7 text-muted-foreground">{{ t("legal.processingDetailsFallback") }}</p>
      </template>
    </section>
    <section id="legal-history" class="scroll-mt-24 border-t border-border py-7">
      <h2 class="mb-4 text-lg font-semibold">{{ t("legal.historySection") }}</h2>
      <ul class="space-y-3 text-sm leading-6">
        <li v-for="revision in revisions" :key="revision.version">
          <NuxtLink :to="revision.path" class="underline underline-offset-4">{{ revision.label }}</NuxtLink>
          <p class="text-muted-foreground">{{ revision.summary }}</p>
        </li>
      </ul>
    </section>
  </article>
</template>

<script setup lang="ts">
import type { Component } from "vue"
import disclaimerKo from "~/data/legal/disclaimer.json"
import disclaimerEn from "~/data/legal/disclaimer.en.json"
import privacyKo from "~/data/legal/privacy.json"
import privacyEn from "~/data/legal/privacy.en.json"
import termsKo from "~/data/legal/terms.json"
import termsEn from "~/data/legal/terms.en.json"
import privacy20261109 from "~/data/legal/archive/privacy-2026-11-09.json"
import privacy20261110 from "~/data/legal/archive/privacy-2026-11-10.json"
import privacy20261111 from "~/data/legal/archive/privacy-2026-11-11.json"
import privacy20261112 from "~/data/legal/archive/privacy-2026-11-12.json"
import privacy20261225 from "~/data/legal/archive/privacy-2026-12-25.json"
import privacy20261225En from "~/data/legal/archive/privacy-2026-12-25.en.json"
import privacy20261228 from "~/data/legal/archive/privacy-2026-12-28.json"
import privacy20261228En from "~/data/legal/archive/privacy-2026-12-28.en.json"
import privacy20270101 from "~/data/legal/archive/privacy-2027-01-01.json"
import privacy20270101En from "~/data/legal/archive/privacy-2027-01-01.en.json"
import terms20261109 from "~/data/legal/archive/terms-2026-11-09.json"
import terms20261225 from "~/data/legal/archive/terms-2026-12-25.json"
import terms20261225En from "~/data/legal/archive/terms-2026-12-25.en.json"
import type { LegalVersion } from "~/utils/legalVersions"
import PrivacyOperations from "./PrivacyOperations.vue"
import PrivacyArchive from "./archive/Privacy20260906.vue"
import TermsArchive from "./archive/Terms20260821.vue"

const props = defineProps<{ kind: "terms" | "privacy" | "disclaimer" }>()
const config = useRuntimeConfig()
const route = useRoute()
const { locale, t } = useI18n()

interface LegalText {
  title: string
  effective: string
  summary: string
  intro: string
  sections: { title: string; paragraphs: string[] }[]
  changes?: string[]
}
// 영어 전문이 없는 옛 문서는 한국어로 보여 준다.
const documents: Record<typeof props.kind, Record<string, { ko: LegalText; en?: LegalText }>> = {
  terms: {
    "2026-12-28": { ko: termsKo, en: termsEn },
    "2026-12-25": { ko: terms20261225, en: terms20261225En },
    "2026-11-09": { ko: terms20261109 },
  },
  privacy: {
    "2027-01-02": { ko: privacyKo, en: privacyEn },
    "2027-01-01": { ko: privacy20270101, en: privacy20270101En },
    "2026-12-28": { ko: privacy20261228, en: privacy20261228En },
    "2026-12-25": { ko: privacy20261225, en: privacy20261225En },
    "2026-11-12": { ko: privacy20261112 },
    "2026-11-11": { ko: privacy20261111 },
    "2026-11-10": { ko: privacy20261110 },
    "2026-11-09": { ko: privacy20261109 },
  },
  disclaimer: { [disclaimerKo.effective]: { ko: disclaimerKo, en: disclaimerEn } },
}
// JSON으로 옮기기 전의 전문
const components: Record<string, Component> = { "privacy:2026-09-06": PrivacyArchive, "terms:2026-08-21": TermsArchive }

const policies = computed(() => [
  { kind: "terms", path: "/terms", title: t("legal.terms") },
  { kind: "privacy", path: "/privacy", title: t("legal.privacy") },
  { kind: "disclaimer", path: "/disclaimer", title: t("legal.disclaimer") },
])
const basePath = computed(() => `/${props.kind}`)
const versionPath = (version: string) => `${basePath.value}?version=${version}`

const auth = useAuthStore()
const { legal } = useSiteNotices()
const state = computed(() => {
  if (props.kind !== "terms" && props.kind !== "privacy") {
    const current: LegalVersion = { version: disclaimerKo.effective, effective: disclaimerKo.effective, change: "minor" }
    return { versions: [current], current, upcoming: undefined, draft: undefined }
  }
  return legal(props.kind)
})
const upcoming = computed(() => state.value.upcoming)
// 시행일을 정하지 않은 문서는 관리자만 미리 본다.
const visible = computed(() => state.value.versions.filter((item) => item.effective || auth.isAdmin))
const requested = computed(() => visible.value.find((item) => item.version === route.query.version))
const shown = computed(() => requested.value ?? state.value.current)
const historical = computed(() => shown.value.version < state.value.current.version)
const isUpcoming = computed(() => shown.value.version > state.value.current.version)
const archived = computed(() => components[`${props.kind}:${shown.value.version}`])
const textOf = (version: string) => {
  const text = documents[props.kind][version]
  return (locale.value === "en" ? text?.en : undefined) ?? text?.ko
}
const document = computed(() => textOf(shown.value.version) ?? textOf(state.value.current.version)!)
const changes = computed(() => (historical.value ? [] : (document.value.changes ?? [])))
const revisions = computed(() =>
  visible.value.map((item) => {
    const { current } = state.value
    const isCurrent = item.version === current.version
    const label = isCurrent ? "legal.currentRevision" : item.version < current.version ? "legal.previousRevision" : "legal.upcomingRevision"
    return {
      version: item.version,
      path: isCurrent ? basePath.value : versionPath(item.version),
      label: t(label, { date: item.effective || t("legal.unscheduled") }),
      summary: textOf(item.version)?.summary ?? t("legal.previousRevisionDesc"),
    }
  }),
)
watchEffect(() => {
  if (route.query.version && !requested.value) {
    throw createError({ statusCode: 404, statusMessage: "Policy version not found" })
  }
})
const operator = computed(() => config.public.legalOperator || config.public.title)
const email = computed(() => config.public.legalEmail || config.public.adminId)
useHead(() => ({ title: document.value.title, meta: [{ name: "robots", content: historical.value || isUpcoming.value ? "noindex,follow" : "index,follow" }] }))
</script>
