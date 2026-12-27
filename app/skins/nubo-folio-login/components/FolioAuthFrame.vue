<template>
  <section class="flex min-h-[calc(100dvh-56px)] items-center justify-center px-5 py-12 sm:py-16">
    <div class="folio-auth w-full max-w-md px-7 py-9 sm:px-10 sm:py-11">
      <header class="mb-8">
        <h1 class="folio-serif text-3xl leading-tight sm:text-4xl">{{ title }}</h1>
        <p v-if="description" class="mt-3 text-sm leading-6 text-muted-foreground">{{ description }}</p>

        <!-- 가입 단계는 렌즈 눈금처럼 빨간 지표가 가리킨다 -->
        <ol v-if="total" class="folio-engrave mt-6 flex border-t border-foreground text-xs" :aria-label="t('folioSkin.stepAria', { step: step ?? 1, total })">
          <li v-for="n in total" :key="n" class="relative flex-1 pt-3 text-center" :class="n === step ? 'font-semibold text-foreground' : 'text-muted-foreground'" :aria-current="n === step ? 'step' : undefined">
            <span v-if="n === step" class="step-index" aria-hidden="true"></span>
            {{ n }}
          </li>
        </ol>
      </header>

      <slot></slot>
    </div>
  </section>
</template>

<script setup lang="ts">
// 카드 대신 파인더의 프레임 선으로 양식을 두른다.
defineProps<{ title: string; description?: string; step?: number; total?: number }>()

const { t } = useI18n()
</script>

<style scoped>
.folio-auth {
  position: relative;
  --mark: 1.25rem;
  --line: 1.5px;
  background:
    linear-gradient(var(--foreground), var(--foreground)) left top / var(--mark) var(--line),
    linear-gradient(var(--foreground), var(--foreground)) left top / var(--line) var(--mark),
    linear-gradient(var(--foreground), var(--foreground)) right top / var(--mark) var(--line),
    linear-gradient(var(--foreground), var(--foreground)) right top / var(--line) var(--mark),
    linear-gradient(var(--foreground), var(--foreground)) left bottom / var(--mark) var(--line),
    linear-gradient(var(--foreground), var(--foreground)) left bottom / var(--line) var(--mark),
    linear-gradient(var(--foreground), var(--foreground)) right bottom / var(--mark) var(--line),
    linear-gradient(var(--foreground), var(--foreground)) right bottom / var(--line) var(--mark);
  background-repeat: no-repeat;
}
.step-index {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  border: 0.28rem solid transparent;
  border-top: 0.4rem solid var(--dot);
  border-bottom: 0;
}
/* 지면 위의 칸은 밑줄 하나로 그린다. */
.folio-auth :deep(input:not([type="hidden"])) {
  border-radius: 0;
  border-width: 0 0 1px;
  border-color: var(--input);
  background: transparent;
  box-shadow: none;
  padding-left: 0;
}
.folio-auth :deep(input:focus-visible) {
  border-color: var(--foreground);
  box-shadow: 0 1px 0 var(--foreground);
}
.folio-auth :deep(.bg-card) {
  background: var(--background);
}
</style>
