<template>
  <ClientOnly>
    <Button
      variant="ghost"
      size="icon"
      class="size-8 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
      :aria-label="tooltip"
      :title="tooltip"
      @click="cycleTheme"
    >
      <SunIcon v-if="activeTheme === 'light'" class="size-4" />
      <MoonIcon v-else class="size-4" />
    </Button>

    <template #fallback>
      <Button variant="ghost" size="icon" class="size-8 rounded-md" :aria-label="t('theme.screenTheme')" disabled>
        <SunIcon class="size-4" />
      </Button>
    </template>
  </ClientOnly>
</template>

<script setup lang="ts">
import { MoonIcon, SunIcon } from "lucide-vue-next"

const { t } = useI18n()
const colorMode = useColorMode()

const activeTheme = computed<"light" | "dark">(() => {
  if (colorMode.preference === "light" || colorMode.preference === "dark") {
    return colorMode.preference
  }
  return colorMode.value === "dark" ? "dark" : "light"
})

const tooltip = computed(() =>
  activeTheme.value === "light" ? t("theme.switchToDark") : t("theme.switchToLight"),
)

const cycleTheme = () => {
  colorMode.preference = activeTheme.value === "light" ? "dark" : "light"
}

onMounted(() => {
  if (colorMode.preference !== "light" && colorMode.preference !== "dark") {
    colorMode.preference = activeTheme.value
  }
})
</script>
