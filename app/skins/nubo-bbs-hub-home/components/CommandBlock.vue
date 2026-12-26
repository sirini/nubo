<template>
  <div class="bbs-screen flex items-start gap-2 py-2 pl-4 pr-2">
    <pre class="min-w-0 flex-1 overflow-x-auto py-1.5 text-left text-[13px] leading-6"><code>{{ code }}</code></pre>
    <button
      type="button"
      class="shrink-0 px-2.5 py-1.5 text-sm font-semibold hover:bg-(--bbs-cursor) hover:text-(--bbs-cursor-on) focus-visible:bg-(--bbs-cursor) focus-visible:text-(--bbs-cursor-on) focus-visible:outline-none"
      :aria-label="`${t('hub.copy')}: ${label}`"
      @click="copy"
    >
      {{ copied ? t("hub.copied") : t("hub.copy") }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"

const props = defineProps<{ code: string; label: string }>()
const { t } = useI18n()
const copied = ref(false)
const copy = async () => {
  try {
    await navigator.clipboard.writeText(props.code)
    copied.value = true
    window.setTimeout(() => (copied.value = false), 1600)
  } catch {
    toast(t("board.copyCodeFailed"))
  }
}
</script>
