<template>
  <Dialog v-model:open="open">
    <DialogTrigger as-child>
      <Button
        variant="ghost"
        size="sm"
        class="h-8 gap-2 rounded-md border border-border/70 bg-surface/60 px-2.5 text-xs font-normal text-muted-foreground hover:bg-accent hover:text-foreground"
        :aria-label="t('search.open')"
      >
        <SearchIcon class="size-3.5 shrink-0" />
        <span class="hidden sm:inline">{{ t("common.search") }}</span>
        <kbd
          class="pointer-events-none hidden rounded border border-border/80 bg-background px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground lg:inline-block"
        >
          ⌘K
        </kbd>
      </Button>
    </DialogTrigger>

    <DialogContent class="gap-0 overflow-hidden p-0 sm:max-w-lg">
      <DialogHeader class="border-b border-border/70 px-5 py-4 text-left">
        <DialogTitle class="text-sm font-semibold tracking-[-0.015em]">{{ t("search.title") }}</DialogTitle>
        <DialogDescription class="text-xs text-muted-foreground">
          {{ t("search.description") }}
        </DialogDescription>
      </DialogHeader>

      <form class="space-y-4 p-5" @submit="submitSearch">
        <div class="flex flex-wrap gap-1.5" role="radiogroup" :aria-label="t('search.criteriaLabel')">
          <button
            v-for="item in searchOptions"
            :key="item.value"
            type="button"
            role="radio"
            :aria-checked="searchOption === item.value"
            class="rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            :class="
              searchOption === item.value
                ? 'bg-primary text-primary-foreground'
                : 'bg-surface-subtle text-muted-foreground hover:bg-accent hover:text-foreground'
            "
            @click="searchOption = item.value"
          >
            {{ item.label }}
          </button>
        </div>

        <div class="flex items-center gap-2">
          <div class="relative flex-1">
            <SearchIcon
              class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              ref="inputRef"
              v-model="searchKeyword"
              type="search"
              :placeholder="t('search.placeholder')"
              class="h-10 pl-9"
              autofocus
            />
          </div>
          <Button type="submit" class="h-10 px-4">{{ t("search.submit") }}</Button>
        </div>
      </form>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { SearchIcon } from "lucide-vue-next"
import { useNuboLayoutContext } from "~/providers/contexts/layout"

const { t } = useI18n()
const { searchOptions, searchOption, searchKeyword, search } = useNuboLayoutContext()
const open = ref(false)

const submitSearch = (event: Event) => {
  const valid = searchKeyword.value.trim().length >= 2
  search(event)
  if (valid) {
    open.value = false
  }
}

const onKeydown = (event: KeyboardEvent) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault()
    open.value = !open.value
  }
}

onMounted(() => {
  window.addEventListener("keydown", onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown)
})
</script>
