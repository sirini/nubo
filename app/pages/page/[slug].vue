<template>
  <article v-if="page" class="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
    <p v-if="page.hidden" role="status" class="mb-6 rounded-lg border bg-muted/40 px-4 py-3 text-sm">{{ t("site.hiddenPage") }}</p>
    <h1 class="nubo-page-title break-words text-2xl font-semibold sm:text-3xl">{{ title }}</h1>
    <!-- eslint-disable vue/no-v-html -- 관리자가 쓴 글도 useSanitize()로 정제한다. -->
    <template v-if="folded">
      <div v-if="folded.intro" class="nubo mt-8 break-words leading-8" v-html="folded.intro"></div>
      <div class="mt-8 divide-y border-y">
        <details v-for="(section, index) in folded.sections" :key="index" class="group">
          <summary class="flex cursor-pointer list-none items-start justify-between gap-4 py-4 font-medium leading-7 [&::-webkit-details-marker]:hidden">
            <h2 class="min-w-0 break-words">{{ section.title }}</h2>
            <ChevronDownIcon class="mt-1.5 size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div class="nubo break-words pb-5 leading-8 text-foreground/90" v-html="section.body"></div>
        </details>
      </div>
    </template>
    <div v-else class="nubo mt-8 break-words leading-8" v-html="html"></div>
    <!-- eslint-enable vue/no-v-html -->
  </article>
  <section v-else class="mx-auto max-w-xl px-4 py-24 text-center">
    <h1 class="text-lg font-semibold">{{ t("apiError.pageMissing") }}</h1>
    <Button class="mt-6" variant="outline" as-child><NuxtLink to="/">{{ t("auth.goHome") }}</NuxtLink></Button>
  </section>
</template>

<script setup lang="ts">
import "~/assets/css/editor.scss"
import { ChevronDownIcon } from "lucide-vue-next"
import type { Resp } from "~/types/common"
import type { SitePage } from "~/types/site"
import { foldSections } from "~/utils/siteMenu"

// 관리 화면에서 만든 소개, 자주 묻는 질문 같은 화면
definePageMeta({ key: (route) => route.path })

const { t } = useI18n()
const { sanitize } = useSanitize()
const config = useRuntimeConfig()
const slug = String(useRoute().params.slug || "")
const { data } = await useFetch<Resp<SitePage>>(`/home/page/${encodeURIComponent(slug)}`, { key: `site-page-${slug}`, baseURL: config.public.apiBase })
const page = computed(() => (data.value?.success ? data.value.result : null))
if (!page.value && import.meta.server) {
  const event = useRequestEvent()
  if (event) setResponseStatus(event, 404)
}

const title = computed(() => recoverChars(page.value?.title ?? ""))
const html = computed(() => sanitize(page.value?.content ?? ""))
const folded = computed(() => {
  const parts = page.value?.folded ? foldSections(html.value) : null
  return parts?.sections.length ? parts : null
})

usePageSeo(() =>
  page.value ? { title: title.value, description: summarizeHtml(page.value.content) || title.value, image: "", path: `/page/${page.value.slug}`, type: "website" } : null,
)
</script>
