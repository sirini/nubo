<template>
  <main class="bbs-error flex min-h-svh flex-col">
    <p class="flex items-center justify-between gap-4 border-b border-(--line) px-5 py-2 text-xs text-(--dim) sm:px-8">
      <span class="truncate">{{ config.public.title }}</span>
      <span class="pixel shrink-0 text-[11px] tabular-nums">{{ statusCode }}</span>
    </p>

    <section aria-labelledby="bbs-error-title" class="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-5 py-12 sm:px-8">
      <p class="pixel text-[66px] font-bold leading-none tabular-nums sm:text-[110px]" aria-hidden="true">{{ statusCode }}</p>
      <h1 id="bbs-error-title" class="pixel mt-6 text-[22px] font-bold leading-snug sm:text-[33px]">{{ title }}</h1>
      <p class="mt-3 max-w-xl text-base leading-7 text-(--dim)">{{ description }}</p>

      <ol class="mt-10 border-y-2 border-(--on) py-3">
        <li v-for="(choice, index) in choices" :key="choice.label">
          <button type="button" class="choice flex w-full items-baseline gap-3 px-2 py-2 text-left" @click="choice.run">
            <span class="pixel w-8 shrink-0 text-right text-[22px] font-bold leading-none">{{ index + 1 }}.</span>
            <span class="text-lg font-semibold">{{ choice.label }}</span>
          </button>
        </li>
      </ol>
      <p class="mt-4 flex items-center gap-2">
        <span class="pixel text-[22px] font-bold leading-none">{{ t("bbsSkin.prompt") }}&gt;</span>
        <span class="cursor" aria-hidden="true"></span>
        <span class="text-sm text-(--dim)">{{ t("bbsSkin.errorKeys") }}</span>
      </p>
    </section>
  </main>
</template>

<script setup lang="ts">
defineOptions({ name: "NuboBbsErrorPage" })

// 오류 화면은 레이아웃 밖에서 열리므로 색과 글꼴을 이 파일에서 직접 정한다.
const { t } = useI18n()
const config = useRuntimeConfig()
const error = useError()
const baseURL = useRuntimeConfig().app.baseURL

useHead({ link: [{ rel: "stylesheet", href: `${baseURL}fonts/galmuri/font.css` }] })

const statusCode = computed(() => error.value?.statusCode || 404)
const title = computed(() => {
  if (statusCode.value === 404) return t("error.notFoundTitle")
  if (statusCode.value === 403) return t("error.forbiddenTitle")
  return t("error.genericTitle")
})
const description = computed(() => {
  if (statusCode.value === 404) return t("error.notFoundDesc")
  if (statusCode.value === 403) return t("error.forbiddenDesc")
  return t("error.genericDesc")
})

const goHome = () => clearError({ redirect: "/" })
const goBack = () => {
  if (window.history.length > 1) {
    window.history.back()
    // 같은 앱 안의 이전 화면으로 돌아가면 오류 상태도 함께 지운다.
    void clearError()
  } else void goHome()
}
const choices = computed(() => [
  { label: t("error.backToHome"), run: goHome },
  { label: t("bbsSkin.errorBack"), run: goBack },
])

const onKey = (event: KeyboardEvent) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return
  const choice = choices.value[Number(event.key) - 1]
  if (choice) choice.run()
}
onMounted(() => window.addEventListener("keydown", onKey))
onBeforeUnmount(() => window.removeEventListener("keydown", onKey))
</script>

<style scoped>
.bbs-error {
  --screen: #1d2bc6;
  --on: #f3f5ff;
  --dim: #b9c1ff;
  --line: #5562e6;
  --cursor: #ffe14a;
  --cursor-on: #151b78;
  background: var(--screen);
  color: var(--on);
}
.pixel {
  font-family: "Galmuri11", "Pretendard Variable", sans-serif;
  letter-spacing: 0;
  font-synthesis: none;
}
.choice:hover,
.choice:focus-visible {
  background: var(--cursor);
  color: var(--cursor-on);
  outline: none;
}
.cursor {
  display: inline-block;
  width: 0.7rem;
  height: 1.35rem;
  background: var(--cursor);
  animation: bbs-error-blink 1.1s steps(1) infinite;
}
@keyframes bbs-error-blink {
  50% {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .cursor {
    animation: none;
  }
}
</style>
