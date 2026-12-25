<template>
  <div v-if="store.enabled" class="flex min-w-0 items-center gap-2">
    <Popover v-model:open="open">
      <PopoverTrigger as-child>
        <Button type="button" variant="ghost" size="sm" class="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground">
          <SmilePlusIcon class="size-4" /> {{ t("sticker.title") }}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" class="w-[min(22rem,calc(100vw-2rem))] p-0">
        <template v-if="store.packs.length">
          <div class="flex gap-1 overflow-x-auto border-b border-border/70 p-2" role="group" :aria-label="t('sticker.packs')">
            <button
              v-if="store.recent.length"
              type="button"
              class="grid size-9 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-accent"
              :class="tab === 0 ? 'bg-accent text-foreground' : ''"
              :aria-pressed="tab === 0"
              :aria-label="t('sticker.recent')"
              :title="t('sticker.recent')"
              @click="tab = 0"
            >
              <Clock3Icon class="size-4" />
            </button>
            <button
              v-for="pack in store.packs"
              :key="pack.uid"
              type="button"
              class="size-9 shrink-0 rounded-md p-1 hover:bg-accent"
              :class="tab === pack.uid ? 'bg-accent' : ''"
              :aria-pressed="tab === pack.uid"
              :aria-label="recoverChars(pack.name)"
              :title="recoverChars(pack.name)"
              @click="tab = pack.uid"
            >
              <img :src="pack.stickers[0]?.path" alt="" loading="lazy" class="size-full object-contain" />
            </button>
          </div>
          <div class="grid max-h-60 grid-cols-4 gap-1 overflow-y-auto p-2">
            <button
              v-for="(sticker, index) in shown"
              :key="sticker.uid"
              type="button"
              class="aspect-square rounded-md p-1 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              :aria-label="t('sticker.pickAria', { name: tabName, index: index + 1 })"
              @click="choose(sticker)"
            >
              <img :src="sticker.path" alt="" loading="lazy" class="size-full object-contain" />
            </button>
          </div>
        </template>
        <p v-else class="px-4 py-6 text-center text-sm leading-6 text-muted-foreground">{{ t("sticker.pickerEmpty") }}</p>
        <div class="flex items-center justify-between gap-2 border-t border-border/70 px-3 py-2 text-xs">
          <label class="flex cursor-pointer items-center gap-2 text-muted-foreground">
            <Checkbox :model-value="store.hidden" @update:model-value="(value) => store.setHidden(value === true)" />
            {{ t("sticker.hide") }}
          </label>
          <NuxtLink to="/sticker" class="font-medium underline-offset-4 hover:underline">{{ t("sticker.browse") }}</NuxtLink>
        </div>
      </PopoverContent>
    </Popover>
    <span v-if="store.selected" class="relative shrink-0">
      <img :src="store.selected.path" :alt="t('sticker.selected')" class="size-14 rounded-md border border-border/70 bg-background object-contain p-1" />
      <button
        type="button"
        class="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full border border-border bg-background text-muted-foreground hover:text-foreground"
        :aria-label="t('sticker.unselect')"
        @click="store.clear"
      >
        <XIcon class="size-3.5" />
      </button>
    </span>
  </div>
  <span v-else></span>
</template>

<script setup lang="ts">
import { Clock3Icon, SmilePlusIcon, XIcon } from "lucide-vue-next"
import type { Sticker } from "~/types/sticker"

const { t } = useI18n()
const auth = useAuthStore()
const store = useStickerStore()
const open = ref(false)
// 0은 최근에 쓴 이모티콘이다.
const tab = ref(0)

const current = computed(() => store.packs.find((pack) => pack.uid === tab.value))
const shown = computed(() => (current.value ? current.value.stickers : store.recent))
const tabName = computed(() => (current.value ? recoverChars(current.value.name) : t("sticker.recent")))

watch(open, (opened) => {
  if (!opened) return
  tab.value = store.recent.length ? 0 : (store.packs[0]?.uid ?? 0)
})
const choose = (sticker: Sticker) => {
  store.pick(sticker)
  open.value = false
}

onMounted(() => store.load())
watch(() => auth.user.uid, () => store.load())
onBeforeUnmount(() => store.clear())
</script>
