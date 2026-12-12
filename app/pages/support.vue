<template>
  <section class="container mx-auto max-w-3xl px-4 py-8 sm:px-6">
    <div class="mb-10 text-center">
      <div class="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-primary/10">
        <LifeBuoyIcon class="size-6 text-primary" />
      </div>
      <h1 class="text-2xl font-bold tracking-tight">{{ t("support.pageTitle", { title }) }}</h1>
      <p class="mt-4 leading-7 text-muted-foreground">
        {{ t("support.subtitle") }}
      </p>
    </div>

    <Card class="overflow-hidden">
      <CardHeader>
        <CardTitle class="text-xl">{{ t("support.emailTitle") }}</CardTitle>
        <CardDescription class="leading-6">
          {{ t("support.emailDesc") }}
        </CardDescription>
      </CardHeader>
      <CardContent class="space-y-5">
        <Button as-child class="h-11 w-full sm:w-auto">
          <a :href="mailtoHref" :aria-label="t('support.sendEmailAria')">
            <MailIcon class="size-4" />
            {{ admin }}
          </a>
        </Button>

        <div class="rounded-xl border border-border/70 bg-muted/30 p-4 text-sm leading-6">
          <p class="font-semibold">{{ t("support.checklistTitle") }}</p>
          <ul class="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
            <li>{{ t("support.checklist1") }}</li>
            <li>{{ t("support.checklist2") }}</li>
            <li>{{ t("support.checklist3") }}</li>
          </ul>
        </div>
      </CardContent>
    </Card>

    <div class="mt-6 grid gap-4 sm:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle class="text-base">{{ t("support.reportTitle") }}</CardTitle>
          <CardDescription class="leading-6">
            {{ t("support.reportDesc") }}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <NuxtLink to="/terms" class="font-medium text-primary underline underline-offset-4">
            {{ t("support.viewTerms") }}
          </NuxtLink>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="text-base">{{ t("support.accountTitle") }}</CardTitle>
          <CardDescription class="leading-6">
            {{ t("support.accountDesc") }}
          </CardDescription>
        </CardHeader>
        <CardContent class="flex flex-col gap-2">
          <NuxtLink
            to="/delete-account"
            class="font-medium text-primary underline underline-offset-4"
          >
            {{ t("support.deleteAccount") }}
          </NuxtLink>
          <NuxtLink to="/privacy" class="font-medium text-primary underline underline-offset-4">
            {{ t("support.privacyPolicy") }}
          </NuxtLink>
        </CardContent>
      </Card>
    </div>
  </section>
</template>

<script setup lang="ts">
import { LifeBuoyIcon, MailIcon } from "lucide-vue-next"

defineOptions({ name: "NuboSupportPage" })

const config = useRuntimeConfig()
const { t } = useI18n()
const title = computed(() => config.public.title)
const admin = computed(() => config.public.adminId)
const mailtoHref = computed(
  () => `mailto:${admin.value}?subject=${encodeURIComponent(t("support.mailSubject", { title: title.value }))}`,
)

useSeoMeta({
  title: () => t("support.pageTitle", { title: title.value }),
  description: () => t("support.seoDesc", { title: title.value }),
})
</script>
