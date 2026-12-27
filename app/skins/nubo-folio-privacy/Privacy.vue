<template>
  <div class="folio-legal">
    <LegalDocument :kind="kind" />
  </div>
</template>

<script setup lang="ts">
import LegalDocument from "~/components/legal/LegalDocument.vue"

defineOptions({ name: "NuboFolioPrivacyPage" })

withDefaults(defineProps<{ kind?: "terms" | "privacy" | "disclaimer" }>(), { kind: "privacy" })
</script>

<style scoped>
/* 사진집 뒤쪽의 판권 쪽처럼: 명조 제목, 가는 선, 상자 없는 차례. */
.folio-legal :deep(.nubo-legal) {
  max-width: 46rem;
}
.folio-legal :deep(.nubo-legal-title) {
  font-family: var(--font-display);
  font-weight: 500;
  font-size: 2.25rem;
  line-height: 1.25;
  letter-spacing: -0.02em;
}
.folio-legal :deep(header) {
  border-color: var(--foreground);
}
.folio-legal :deep(section h2) {
  font-family: var(--font-display);
  font-weight: 500;
}
.folio-legal :deep(nav.rounded-lg),
.folio-legal :deep(aside.rounded-lg) {
  border-width: 1px 0;
  border-radius: 0;
  background: transparent;
  padding-left: 0;
  padding-right: 0;
}
.folio-legal :deep(time),
.folio-legal :deep(nav ol) {
  font-variant-numeric: tabular-nums;
}
</style>
