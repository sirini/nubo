<template>
  <article class="nubo-legal mx-auto w-full max-w-4xl px-4 py-10 sm:px-8 sm:py-14">
    <header class="border-b border-border pb-7">
      <p class="mb-3 text-sm text-muted-foreground">{{ config.public.title }} · {{ t("legal.servicePolicy") }}</p>
      <h1 class="nubo-legal-title text-2xl font-semibold tracking-tight sm:text-3xl">{{ document.title }}</h1>
      <p v-if="!archived" class="mt-4 leading-7 text-muted-foreground">{{ document.intro }}</p>
      <p class="mt-4 text-sm text-muted-foreground">{{ t("legal.effectiveDate") }}: <time :datetime="archived ? previous?.date : document.effective">{{ archived ? previous?.date : document.effective }}</time></p>
      <nav :aria-label="t('legal.servicePolicy')" class="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <NuxtLink v-for="item in policies" :key="item.kind" :to="item.path" class="underline underline-offset-4" :aria-current="kind === item.kind ? 'page' : undefined">{{ item.title }}</NuxtLink>
      </nav>
    </header>

    <aside v-if="historical" role="status" class="my-6 rounded-lg border border-border bg-muted/40 p-4 text-sm leading-6">
      {{ t("legal.historicalNotice") }}
      <NuxtLink :to="basePath" class="underline underline-offset-4">{{ t("legal.viewCurrentDoc") }}</NuxtLink>
    </aside>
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
        <li><NuxtLink :to="basePath" class="underline underline-offset-4">{{ t("legal.currentRevision", { date: currentDocument.effective }) }}</NuxtLink><p class="text-muted-foreground">{{ currentDocument.summary }}</p></li>
        <li v-for="revision in revisions" :key="revision.date"><NuxtLink :to="`${basePath}?version=${revision.date}`" class="underline underline-offset-4">{{ t("legal.previousRevision", { date: revision.date }) }}</NuxtLink><p class="text-muted-foreground">{{ t("legal.previousRevisionDesc") }}</p></li>
      </ul>
    </section>
  </article>
</template>

<script setup lang="ts">
import termsKo from "~/data/legal/terms.json"
import termsEn from "~/data/legal/terms.en.json"
import terms20261109 from "~/data/legal/archive/terms-2026-11-09.json"
import privacy20261112 from "~/data/legal/archive/privacy-2026-11-12.json"
import privacy20261111 from "~/data/legal/archive/privacy-2026-11-11.json"
import privacy20261110 from "~/data/legal/archive/privacy-2026-11-10.json"
import privacy20261109 from "~/data/legal/archive/privacy-2026-11-09.json"
import privacyKo from "~/data/legal/privacy.json"
import privacyEn from "~/data/legal/privacy.en.json"
import disclaimerKo from "~/data/legal/disclaimer.json"
import disclaimerEn from "~/data/legal/disclaimer.en.json"
import PrivacyOperations from "./PrivacyOperations.vue"
import PrivacyArchive from "./archive/Privacy20260906.vue"
import TermsArchive from "./archive/Terms20260821.vue"

const props = defineProps<{ kind: "terms" | "privacy" | "disclaimer" }>()
const config = useRuntimeConfig()
const route = useRoute()
const { locale, t } = useI18n()

const localizedDocuments = {
  ko: { terms: termsKo, privacy: privacyKo, disclaimer: disclaimerKo },
  en: { terms: termsEn, privacy: privacyEn, disclaimer: disclaimerEn },
}
const policies = computed(() => [
  { kind: "terms", path: "/terms", title: t("legal.terms") },
  { kind: "privacy", path: "/privacy", title: t("legal.privacy") },
  { kind: "disclaimer", path: "/disclaimer", title: t("legal.disclaimer") },
])
const currentDocument = computed(() => {
  const pack = locale.value === "en" ? localizedDocuments.en : localizedDocuments.ko
  return pack[props.kind]
})
const basePath = computed(() => `/${props.kind}`)
const revisions = computed(() => props.kind === "privacy" ? [{ date: "2026-11-12" }, { date: "2026-11-11" }, { date: "2026-11-10" }, { date: "2026-11-09" }, { date: "2026-09-06" }] : props.kind === "terms" ? [{ date: "2026-11-09" }, { date: "2026-08-21" }] : [])
const previous = computed(() => revisions.value.find((item) => item.date === route.query.version))
const historical = computed(() => !!previous.value)
const archived = computed(() => previous.value?.date === "2026-09-06" ? PrivacyArchive : previous.value?.date === "2026-08-21" ? TermsArchive : undefined)
const document = computed(() => props.kind === "terms" && previous.value?.date === "2026-11-09" ? terms20261109 : props.kind === "privacy" && previous.value?.date === "2026-11-12" ? privacy20261112 : props.kind === "privacy" && previous.value?.date === "2026-11-11" ? privacy20261111 : props.kind === "privacy" && previous.value?.date === "2026-11-10" ? privacy20261110 : props.kind === "privacy" && previous.value?.date === "2026-11-09" ? privacy20261109 : currentDocument.value)
watchEffect(() => {
  if (route.query.version && route.query.version !== currentDocument.value.effective && !previous.value) {
    throw createError({ statusCode: 404, statusMessage: "Policy version not found" })
  }
})
const operator = computed(() => config.public.legalOperator || config.public.title)
const email = computed(() => config.public.legalEmail || config.public.adminId)
useHead(() => ({ title: document.value.title, meta: [{ name: "robots", content: historical.value ? "noindex,follow" : "index,follow" }] }))
</script>
