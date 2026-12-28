<template>
  <div class="space-y-3 break-keep text-sm leading-6">
    <label class="flex cursor-pointer items-start gap-2.5">
      <Checkbox class="mt-1" :model-value="answers.terms" @update:model-value="set('terms', $event)" />
      <span>
        <NuxtLink to="/terms" target="_blank" class="font-medium underline underline-offset-4">{{ t("legal.terms") }}</NuxtLink>{{ t("consent.agreeTerms") }}
      </span>
    </label>
    <label v-if="askAge" class="flex cursor-pointer items-start gap-2.5">
      <Checkbox class="mt-1" :model-value="answers.age14" @update:model-value="set('age14', $event)" />
      <span>{{ t("consent.age14") }}</span>
    </label>
    <label v-if="askNewsletter && newsletterIntro" class="flex cursor-pointer items-start gap-2.5">
      <Checkbox class="mt-1" :model-value="answers.newsletter" @update:model-value="set('newsletter', $event)" />
      <span>
        {{ newsletterIntro }} <span class="text-muted-foreground">{{ t("consent.optional") }}</span>
        <span class="block text-xs leading-5 text-muted-foreground">{{ t("consent.newsletterDetail") }}</span>
      </span>
    </label>
    <p class="text-xs leading-5 text-muted-foreground">
      {{ t("consent.privacyBefore") }}<NuxtLink to="/privacy" target="_blank" class="underline underline-offset-4">{{ t("legal.privacy") }}</NuxtLink>{{ t("consent.privacyAfter") }}
    </p>
  </div>
</template>

<script setup lang="ts">
import type { ConsentAnswers } from "~/types/consent"

defineProps<{ askAge?: boolean; askNewsletter?: boolean }>()
const answers = defineModel<ConsentAnswers>({ required: true })
const { t } = useI18n()
const { newsletterIntro } = useSiteNotices()
const set = (key: keyof ConsentAnswers, value: unknown) => {
  answers.value = { ...answers.value, [key]: value === true }
}
</script>
