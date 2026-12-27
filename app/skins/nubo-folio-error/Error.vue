<template>
  <main class="folio-error flex min-h-svh items-center justify-center px-6 py-14">
    <section aria-labelledby="folio-error-title" class="grid w-full max-w-4xl items-end gap-8 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:gap-12">
      <!-- 찍히지 않은 한 컷. 필름 가장자리에 오류 번호가 적혀 있다. -->
      <div aria-hidden="true">
        <div class="blank-frame aspect-[3/2] w-full"></div>
        <p class="engrave mt-2 flex justify-between text-xs">
          <span>{{ statusCode }}</span>
          <span class="arrow"></span>
          <span>{{ statusCode }}A</span>
        </p>
      </div>

      <div>
        <h1 id="folio-error-title" class="serif text-3xl leading-tight sm:text-4xl">{{ title }}</h1>
        <p class="mt-4 text-base leading-7 text-(--dim)">{{ description }}</p>
        <div class="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-[15px]">
          <button type="button" class="link" @click="clearError({ redirect: '/' })">{{ t("error.backToHome") }}</button>
          <button type="button" class="link" @click="goBack">{{ t("folioSkin.errorBack") }}</button>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
defineOptions({ name: "NuboFolioErrorPage" })

// 오류 화면은 레이아웃 밖에서 열리므로 색과 글꼴을 이 파일에서 직접 정한다.
const { t } = useI18n()
const error = useError()
const baseURL = useRuntimeConfig().app.baseURL

useHead({
  link: [
    { rel: "stylesheet", href: `${baseURL}fonts/hahmlet/font.css` },
    { rel: "stylesheet", href: `${baseURL}fonts/barlow-semi-condensed/font.css` },
  ],
})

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

const goBack = () => {
  if (window.history.length > 1) {
    window.history.back()
    void clearError()
  } else void clearError({ redirect: "/" })
}
</script>

<style scoped>
.folio-error {
  --paper: #f6f6f6;
  --ink: #161616;
  --dim: #5a5a5a;
  --frame: #e1e1e1;
  --dot: #c9261c;
  background: var(--paper);
  color: var(--ink);
}
:global(.dark) .folio-error {
  --paper: #0e0e0e;
  --ink: #ebebeb;
  --dim: #a2a2a2;
  --frame: #1b1b1b;
  --dot: #ff5b4a;
}
.blank-frame {
  position: relative;
  background: var(--frame);
}
/* 파인더의 프레임 선 */
.blank-frame::after {
  content: "";
  position: absolute;
  inset: 1rem;
  --mark: 1.25rem;
  --line: 1.5px;
  background:
    linear-gradient(var(--ink), var(--ink)) left top / var(--mark) var(--line),
    linear-gradient(var(--ink), var(--ink)) left top / var(--line) var(--mark),
    linear-gradient(var(--ink), var(--ink)) right top / var(--mark) var(--line),
    linear-gradient(var(--ink), var(--ink)) right top / var(--line) var(--mark),
    linear-gradient(var(--ink), var(--ink)) left bottom / var(--mark) var(--line),
    linear-gradient(var(--ink), var(--ink)) left bottom / var(--line) var(--mark),
    linear-gradient(var(--ink), var(--ink)) right bottom / var(--mark) var(--line),
    linear-gradient(var(--ink), var(--ink)) right bottom / var(--line) var(--mark);
  background-repeat: no-repeat;
  opacity: 0.55;
}
.engrave {
  font-family: "Barlow Semi Condensed", "Pretendard Variable", sans-serif;
  font-variant-numeric: tabular-nums lining-nums;
  letter-spacing: 0.08em;
  color: var(--dim);
}
.arrow {
  align-self: center;
  border: 0.28rem solid transparent;
  border-left: 0.45rem solid var(--dot);
  border-right: 0;
}
.serif {
  font-family: "Hahmlet", "Pretendard Variable", serif;
  font-weight: 500;
  letter-spacing: -0.02em;
}
.link {
  border-bottom: 1px solid var(--ink);
  padding-bottom: 0.125rem;
  cursor: pointer;
}
.link:hover {
  border-bottom-width: 2px;
}
.link:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: 4px;
}
</style>
