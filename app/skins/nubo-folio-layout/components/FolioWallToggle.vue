<template>
  <ClientOnly>
    <Button
      variant="ghost"
      size="icon"
      class="size-8 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
      :aria-label="label"
      :title="label"
      @click="cycleWall"
    >
      <SunIcon v-if="wall === 'paper'" class="size-4" />
      <ContrastIcon v-else-if="wall === 'gray'" class="size-4" />
      <MoonIcon v-else class="size-4" />
    </Button>

    <template #fallback>
      <Button variant="ghost" size="icon" class="size-8 rounded-md" :aria-label="t('folioSkin.wall')" disabled>
        <SunIcon class="size-4" />
      </Button>
    </template>
  </ClientOnly>
</template>

<script setup lang="ts">
import { ContrastIcon, MoonIcon, SunIcon } from "lucide-vue-next"
import type { MessageKey } from "~/locales"
import { useFolioWall, type FolioWall } from "../wall"

const { t } = useI18n()
const { wall, cycleWall } = useFolioWall()

const NAMES: Record<FolioWall, MessageKey> = {
  paper: "folioSkin.wallPaper",
  gray: "folioSkin.wallGray",
  dark: "folioSkin.wallDark",
}
const label = computed(() => t("folioSkin.wallNow", { name: t(NAMES[wall.value]) }))
</script>
