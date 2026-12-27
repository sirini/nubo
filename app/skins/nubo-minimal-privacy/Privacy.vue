<template>
  <LegalDocument :kind="kind" />
</template>

<script setup lang="ts">
import LegalDocument from "~/components/legal/LegalDocument.vue"

defineOptions({ name: "NuboMinimalPrivacyPage" })

withDefaults(defineProps<{ kind?: "terms" | "privacy" | "disclaimer" }>(), { kind: "privacy" })
</script>
