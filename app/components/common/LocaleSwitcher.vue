<template>
  <DropdownMenu v-if="variant === 'icon'">
    <DropdownMenuTrigger as-child>
      <Button
        variant="ghost"
        size="icon"
        class="size-8 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
        :aria-label="t('locale.selectLanguage')"
        :title="t('locale.selectLanguage')"
      >
        <LanguagesIcon class="size-4" />
      </Button>
    </DropdownMenuTrigger>

    <DropdownMenuContent align="end" class="min-w-36">
      <DropdownMenuLabel class="text-xs text-muted-foreground">
        {{ t("locale.label") }}
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        v-for="item in availableLocales"
        :key="item.code"
        class="flex cursor-pointer items-center justify-between gap-3"
        @select="handleSelect(item.code)"
      >
        <span :class="locale === item.code ? 'font-medium text-foreground' : ''">
          {{ item.nativeLabel }}
        </span>
        <CheckIcon v-if="locale === item.code" class="size-3.5 text-foreground" />
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>

  <div v-else class="flex flex-wrap items-center gap-1.5" role="group" :aria-label="t('locale.selectLanguage')">
    <Button
      v-for="item in availableLocales"
      :key="item.code"
      type="button"
      size="sm"
      :variant="locale === item.code ? 'secondary' : 'ghost'"
      class="h-7 rounded-md px-2.5 text-xs"
      @click="handleSelect(item.code)"
    >
      {{ item.nativeLabel }}
    </Button>
  </div>
</template>

<script setup lang="ts">
import { CheckIcon, LanguagesIcon } from "lucide-vue-next"

withDefaults(
  defineProps<{
    variant?: "icon" | "inline"
  }>(),
  {
    variant: "icon",
  },
)

const emit = defineEmits<{
  (e: "change", locale: string): void
}>()

const { locale, availableLocales, t, setLocale } = useI18n()

const handleSelect = async (code: string) => {
  if (locale.value === code) return
  await setLocale(code)
  emit("change", code)
}
</script>
