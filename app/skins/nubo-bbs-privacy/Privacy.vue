<template>
  <div class="bbs-legal">
    <LegalDocument :kind="kind" />
  </div>
</template>

<script setup lang="ts">
import LegalDocument from "~/components/legal/LegalDocument.vue"

defineOptions({ name: "NuboBbsPrivacyPage" })

withDefaults(defineProps<{ kind?: "terms" | "privacy" | "disclaimer" }>(), { kind: "privacy" })
</script>

<style scoped>
/* 문서 제목은 픽셀 글꼴(11px의 배수)로, 차례는 번호 메뉴처럼 그린다. */
.bbs-legal :deep(.nubo-legal-title) {
  font-family: var(--font-display);
  font-size: 22px;
  line-height: 1.4;
  letter-spacing: 0;
  font-synthesis: none;
}
@media (min-width: 640px) {
  .bbs-legal :deep(.nubo-legal-title) {
    font-size: 33px;
  }
}
.bbs-legal :deep(header) {
  border-bottom-width: 2px;
  border-color: var(--foreground);
}
.bbs-legal :deep(nav ol) {
  counter-reset: bbs-toc;
}
.bbs-legal :deep(nav ol li) {
  counter-increment: bbs-toc;
  display: flex;
  gap: 0.5rem;
}
.bbs-legal :deep(nav ol li)::before {
  content: counter(bbs-toc) ".";
  min-width: 1.5rem;
  text-align: right;
  font-variant-numeric: tabular-nums;
  color: var(--muted-foreground);
}
.bbs-legal :deep(section h2) {
  border-left: 0.5rem solid var(--primary);
  padding-left: 0.625rem;
}
</style>
