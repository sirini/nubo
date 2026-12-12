<template>
  <section id="privacy-operations" class="my-8 rounded-lg border border-border p-5 text-sm leading-7">
    <h2 class="mb-4 text-lg font-semibold">{{ t("legal.opsTitle") }}</h2>
    <p v-if="!status?.available" role="status" class="text-muted-foreground">{{ t("legal.opsUnavailable") }}</p>
    <template v-else>
      <h3 class="mt-4 font-semibold">{{ t("legal.opsExternalTitle") }}</h3>
      <p v-if="status.providers.length === 0">{{ t("legal.opsExternalNone") }}</p>
      <p v-else>{{ t("legal.opsExternalActive", { providers: status.providers.join(", ") }) }}</p>
      <p class="mt-2 text-muted-foreground">{{ t("legal.opsExternalHosting") }}</p>
      <h3 class="mt-4 font-semibold">{{ t("legal.opsOpenAiTitle") }}</h3>
      <p v-if="!status.imageDescriptionEnabled">{{ t("legal.opsOpenAiDisabled") }}</p>
      <p v-else>{{ t("legal.opsOpenAiEnabled") }}</p>
      <p class="mt-2 text-muted-foreground">{{ t("legal.opsOpenAiNote") }}</p>
      <template v-if="status.visitLogEnabled || status.visitLogRetentionDays">
        <h3 class="mt-4 font-semibold">{{ t("legal.opsVisitTitle") }}</h3>
        <p>{{ t("legal.opsVisitBody") }}</p>
        <p v-if="status.visitLogManualDeletionOnly">{{ t("legal.opsVisitManualOnly") }}</p>
        <p v-else>{{ t("legal.opsVisitRetention", { days: status.visitLogRetentionDays ?? 0 }) }}</p>
      </template>
      <h3 class="mt-4 font-semibold">{{ t("legal.opsSecurityTitle") }}</h3>
      <template v-if="status.securityLogEnabled">
        <p>{{ t("legal.opsSecurityBody") }}</p>
        <p>{{ t("legal.opsSecurityRetention", { days: status.securityLogRetentionDays ?? 0 }) }}</p>
        <p v-if="status.securityLogMaskedIP">{{ t("legal.opsSecurityMaskedIp") }}</p>
        <p v-else>{{ t("legal.opsSecurityNoIp") }}</p>
        <p>{{ t("legal.opsSecurityExclusion") }}</p>
      </template>
      <p v-else>{{ t("legal.opsSecurityDisabled") }}</p>
      <template v-if="status.auditLogEnabled || status.auditLogRetentionDays">
        <h3 class="mt-4 font-semibold">{{ t("legal.opsAuditTitle") }}</h3>
        <p>{{ t("legal.opsAuditBodyPrefix") }} <span v-if="status.auditLogManualDeletionOnly">{{ t("legal.opsAuditManualOnly") }}</span><span v-else>{{ t("legal.opsAuditRetention", { days: status.auditLogRetentionDays ?? 0 }) }}</span></p>
        <p>{{ t("legal.opsAuditIntegrity") }}</p>
      </template>
      <p class="mt-3 text-muted-foreground">{{ t("legal.opsLegacyNote") }}</p>
    </template>
  </section>
</template>

<script setup lang="ts">
import type { PrivacyOperationalStatus } from "~/types/legal"
const config = useRuntimeConfig()
const { t } = useI18n()
const { data: status } = await useFetch<PrivacyOperationalStatus>("/legal/status", { baseURL: config.public.apiBase, key: "legal-operational-status" })
</script>
