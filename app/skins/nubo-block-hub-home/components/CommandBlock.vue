<template>
  <div class="flex items-start gap-2 rounded-md bg-(--block-1) py-2 pl-4 pr-2 text-(--block-1-on)">
    <pre class="min-w-0 flex-1 overflow-x-auto py-1.5 text-left text-[13px] leading-6"><code>{{ code }}</code></pre>
    <button
      type="button"
      class="shrink-0 rounded px-2.5 py-1.5 text-sm font-medium hover:bg-current/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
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
