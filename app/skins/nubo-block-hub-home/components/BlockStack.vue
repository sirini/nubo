<template>
  <div>
    <div class="flex flex-wrap justify-center gap-2" role="group" :aria-label="t('hub.stackLabel')">
      <button
        v-for="block in BLOCKS"
        :key="block.key"
        type="button"
        :aria-pressed="picked.includes(block.key)"
        class="inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        :class="picked.includes(block.key) ? 'border-foreground bg-foreground text-background' : 'border-input bg-card text-muted-foreground hover:text-foreground'"
        @click="toggle(block.key)"
      >
        <CheckIcon v-if="picked.includes(block.key)" class="size-3.5" /><PlusIcon v-else class="size-3.5" />
        {{ t(block.name) }}
      </button>
    </div>

    <!-- 아래에서부터 쌓이도록 줄을 거꾸로 감는다 -->
    <div class="stack mt-6 flex min-h-[23rem] flex-wrap-reverse content-start gap-1.5 overflow-hidden sm:mt-8" aria-hidden="true">
      <div
        v-for="(block, index) in shown"
        :key="block.key"
        class="stack-block flex h-44 min-w-[45%] flex-col justify-between overflow-hidden rounded-md p-4 text-left sm:min-w-[28%] sm:p-5"
        :style="{
          flex: `${block.grow} 1 0%`,
          background: `var(--block-${block.color})`,
          color: `var(--block-${block.color}-on)`,
          animationDelay: settled ? '0ms' : `${index * 90}ms`,
        }"
      >
        <span class="text-lg leading-tight sm:text-xl" style="font-family: var(--font-display, inherit); font-weight: 600">{{ t(block.name) }}</span>
        <div v-if="block.key === 'talk'" class="space-y-2.5">
          <div v-for="width in ['78%', '62%', '70%']" :key="width" class="flex items-center gap-2.5">
            <i class="size-4 rounded-full bg-current opacity-35"></i><i class="h-2 rounded-full bg-current opacity-25" :style="{ width }"></i>
          </div>
        </div>
        <div v-else-if="block.key === 'photo'" class="grid h-20 grid-cols-4 grid-rows-2 gap-1">
          <i class="col-span-2 row-span-2 bg-current opacity-30"></i><i class="bg-current opacity-15"></i><i class="bg-current opacity-20"></i><i class="col-span-2 bg-current opacity-25"></i>
        </div>
        <div v-else-if="block.key === 'blog'" class="space-y-2">
          <i class="block h-9 bg-current opacity-15"></i><i class="block h-2 w-4/5 rounded-full bg-current opacity-30"></i><i class="block h-2 w-3/5 rounded-full bg-current opacity-20"></i>
        </div>
        <span v-else class="truncate text-2xl tabular-nums tracking-[-0.03em] sm:text-4xl" style="font-family: var(--font-display, inherit); font-weight: 600">{{ t(block.sample!) }}</span>
      </div>
    </div>
    <p class="mt-4 text-center text-sm text-muted-foreground">{{ t("hub.stackHint") }}</p>
  </div>
</template>

<script setup lang="ts">
import { CheckIcon, PlusIcon } from "lucide-vue-next"
import type { MessageKey } from "~/locales"

type Block = { key: string; name: MessageKey; color: number; grow: number; sample?: MessageKey }
const BLOCKS: Block[] = [
  { key: "talk", name: "hub.blockTalk", color: 1, grow: 5 },
  { key: "photo", name: "hub.blockPhoto", color: 2, grow: 4 },
  { key: "trade", name: "hub.blockTrade", color: 3, grow: 4, sample: "hub.sampleTrade" },
  { key: "blog", name: "hub.blockBlog", color: 3, grow: 3 },
  { key: "deal", name: "hub.blockDeal", color: 4, grow: 5, sample: "hub.sampleDeal" },
  { key: "item", name: "hub.blockItem", color: 2, grow: 4, sample: "hub.sampleItem" },
]
const { t } = useI18n()
const picked = ref(["talk", "photo", "trade", "blog", "deal"])
const shown = computed(() => picked.value.map((key) => BLOCKS.find((block) => block.key === key)!))
const settled = ref(false)
onMounted(() => window.setTimeout(() => (settled.value = true), 1200))
// 새로 고른 블록은 맨 위에 놓인다. 마지막 하나는 남겨 둔다.
const toggle = (key: string) => {
  settled.value = true
  if (!picked.value.includes(key)) picked.value.push(key)
  else if (picked.value.length > 1) picked.value = picked.value.filter((item) => item !== key)
}
</script>

<style scoped>
.stack-block {
  animation: stack-drop 460ms cubic-bezier(0.2, 0.9, 0.3, 1) backwards;
}
@keyframes stack-drop {
  from {
    transform: translateY(-26rem);
  }
}
@media (prefers-reduced-motion: reduce) {
  .stack-block {
    animation: none;
  }
}
</style>
