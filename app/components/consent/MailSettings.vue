<template>
  <div v-if="state" class="space-y-4 border-t border-border/70 pt-3">
    <div v-if="newsletterIntro || subscribed" class="space-y-1.5">
      <div class="flex items-center justify-between gap-3">
        <Label for="newsletter-switch">{{ t("consent.newsletterTitle") }}</Label>
        <Switch id="newsletter-switch" :model-value="subscribed" :disabled="saving" @update:model-value="change" />
      </div>
      <p class="text-xs leading-5 text-muted-foreground">{{ newsletterIntro }}</p>
      <p class="text-xs leading-5 text-muted-foreground">{{ t("consent.newsletterDetail") }}</p>
    </div>

    <div v-if="mailReady || state.contactEmail" class="space-y-1.5">
      <p class="text-sm font-medium">{{ t("consent.contactLabel") }}</p>
      <p v-if="state.blocked" class="text-xs leading-5 text-destructive">{{ t(blockedKey) }}</p>
      <div v-if="state.contactEmail" class="flex items-center justify-between gap-3">
        <p class="min-w-0 break-all text-sm">{{ state.contactEmail }}</p>
        <Button type="button" size="sm" variant="outline" class="shrink-0" :disabled="saving" @click="remove">{{ t("common.delete") }}</Button>
      </div>
      <p class="text-xs leading-5 text-muted-foreground">{{ state.contactEmail ? t("consent.contactInUse") : t("consent.contactHint") }}</p>
      <ContactEmail v-if="mailReady && !state.contactEmail" />
    </div>

    <details v-if="state.history.length">
      <summary class="cursor-pointer text-sm font-medium">{{ t("consent.historyTitle") }}</summary>
      <ConsentHistory class="mt-2" :items="state.history" />
    </details>
  </div>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import ConsentHistory from "./ConsentHistory.vue"
import ContactEmail from "./ContactEmail.vue"

const { t } = useI18n()
const { newsletterIntro, mailReady } = useSiteNotices()
const { state, load, save, removeContact } = useConsent()
const { newsletterToast } = useNewsletterToast()
const saving = ref(false)
const subscribed = computed(() => state.value?.latest.newsletter?.granted === true)
const blockedKey = computed(() =>
  state.value?.blocked === "relay" ? "consent.blockedRelay" : state.value?.blocked === "none" ? "consent.blockedNone" : "consent.blockedBounced",
)

const change = async (granted: boolean) => {
  saving.value = true
  const response = await save([{ kind: "newsletter", granted }], "profile").catch(() => null)
  saving.value = false
  if (response?.success) toast.success(newsletterToast(granted))
  else toast.error(t("consent.saveFailed"))
}
const remove = async () => {
  saving.value = true
  const response = await removeContact().catch(() => null)
  saving.value = false
  if (response?.success) toast.success(t("consent.contactRemoved"))
  else toast.error(t("consent.saveFailed"))
}

onMounted(() => load().catch(() => undefined))
</script>
