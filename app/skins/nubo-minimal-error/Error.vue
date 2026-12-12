<template>
  <main
    class="flex min-h-svh items-center justify-center bg-background px-5 py-12 text-foreground sm:px-8"
  >
    <section
      aria-labelledby="minimal-error-title"
      class="w-full max-w-md rounded-xl border border-border/80 bg-card p-8 sm:p-10"
    >
      <div class="mb-8 flex items-center justify-between border-b border-border/70 pb-5">
        <span class="nubo-kicker">Error</span>
        <span class="font-mono text-sm font-medium tabular-nums text-muted-foreground">
          {{ statusCode }}
        </span>
      </div>

      <h1 id="minimal-error-title" class="nubo-page-title">
        {{ title }}
      </h1>
      <p class="mt-3 text-sm leading-7 text-muted-foreground">
        {{ description }}
      </p>

      <div class="mt-8 flex items-center gap-2.5 pt-2">
        <Button size="sm" class="h-9 gap-1.5 px-4" @click="clearError({ redirect: '/' })">
          <ArrowLeftIcon class="size-4" aria-hidden="true" />
          {{ t("error.backToHome") }}
        </Button>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { ArrowLeftIcon } from "lucide-vue-next"

defineOptions({ name: "NuboMinimalErrorPage" })

const { t } = useI18n()
const error = useError()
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
</script>
