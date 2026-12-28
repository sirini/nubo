<template>
  <main class="bbs-error flex min-h-svh items-center justify-center px-4 py-10">
    <section aria-labelledby="bbs-error-title" class="window w-full max-w-2xl">
      <p class="titlebar"><span class="pixel truncate text-[11px] font-bold">{{ config.public.title }}</span></p>

      <div class="px-5 py-7 sm:px-8 sm:py-9">
        <div class="flex items-start gap-5 sm:gap-7">
          <PixelIcon name="computer" class="size-16! sm:size-24!" />
          <div class="min-w-0">
            <p class="pixel text-[44px] font-bold leading-none tabular-nums sm:text-[66px]" aria-hidden="true">{{ statusCode }}</p>
            <h1 id="bbs-error-title" class="pixel mt-4 break-keep text-[22px] font-bold leading-snug">{{ title }}</h1>
          </div>
        </div>
        <p class="mt-5 max-w-xl break-keep text-base leading-7 text-(--dim)">{{ description }}</p>

        <ol class="mt-7 border-t-2 border-(--on) pt-3">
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
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import PixelIcon from "~/components/pixel/PixelIcon.vue"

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
  --desk: #dfdddb;
  --desk-dot: #cac8c5;
  --paper: #fcfbfa;
  --on: #201f1d;
  --dim: #5d5b58;
  --shadow: #201f1d;
  background: conic-gradient(var(--desk-dot) 25%, var(--desk) 0 50%, var(--desk-dot) 0 75%, var(--desk) 0) 0 0 / 4px 4px;
  color: var(--on);
}
:global(.dark .bbs-error) {
  --desk: #1f1e1d;
  --desk-dot: #31302e;
  --paper: #2e2d2c;
  --on: #e7e5e2;
  --dim: #b2b0ac;
  --shadow: #100f0e;
}
.window {
  border: 2px solid var(--on);
  background: var(--paper);
  box-shadow: 4px 4px 0 0 var(--shadow);
}
.titlebar {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border-bottom: 2px solid var(--on);
  padding: 0.4rem 0.6rem;
}
.titlebar::before,
.titlebar::after {
  content: "";
  flex: 1 1 1.5rem;
  min-width: 1rem;
  height: 18px;
  background: repeating-linear-gradient(var(--on) 0 2px, transparent 2px 4px);
}
.pixel {
  font-family: "Galmuri11", "Pretendard Variable", sans-serif;
  letter-spacing: 0;
  font-synthesis: none;
}
.choice:hover,
.choice:focus-visible {
  background: var(--on);
  color: var(--paper);
  outline: none;
}
.cursor {
  display: inline-block;
  width: 0.7rem;
  height: 1.35rem;
  background: var(--on);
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
