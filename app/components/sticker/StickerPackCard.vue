<template>
  <article class="flex h-full flex-col rounded-xl border border-border/80 bg-card p-4">
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <h2 class="break-keep font-medium">{{ recoverChars(pack.name) }}</h2>
        <p class="nubo-meta mt-0.5">
          <NuxtLink v-if="pack.writer.uid" :to="`/user/${pack.writer.uid}`" class="hover:underline">{{ recoverChars(pack.writer.name) }}</NuxtLink>
          <template v-else>{{ pack.builtIn ? t("sticker.builtInHint") : t("sticker.unknownWriter") }}</template>
          <template v-if="pack.holders"> · {{ t("sticker.holders", { count: pack.holders }) }}</template>
        </p>
      </div>
      <slot name="action"></slot>
    </div>
    <p v-if="pack.description" class="mt-2 text-sm leading-6 text-muted-foreground">{{ recoverChars(pack.description) }}</p>
    <ul v-if="pack.stickers.length" class="mt-3 grid grid-cols-5 gap-1">
      <li v-for="sticker in shown" :key="sticker.uid" class="aspect-square rounded-md bg-surface/70 p-1">
        <img :src="sticker.path" alt="" loading="lazy" class="size-full object-contain" />
      </li>
    </ul>
    <div v-if="pack.stickers.length > PREVIEW || $slots.footer" class="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
      <Button v-if="pack.stickers.length > PREVIEW" type="button" variant="ghost" size="sm" class="h-7 px-2 text-xs text-muted-foreground" :aria-expanded="expanded" @click="expanded = !expanded">
        {{ expanded ? t("sticker.less") : t("sticker.more", { count: pack.stickers.length }) }}
      </Button>
      <slot name="footer"></slot>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { StickerPack } from "~/types/sticker"

const PREVIEW = 5
const props = defineProps<{ pack: StickerPack }>()
const { t } = useI18n()
const expanded = ref(false)
const shown = computed(() => (expanded.value ? props.pack.stickers : props.pack.stickers.slice(0, PREVIEW)))
</script>
