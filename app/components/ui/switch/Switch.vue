<template>
  <button
    type="button"
    role="switch"
    :aria-checked="modelValue"
    :disabled="disabled"
    :data-state="modelValue ? 'checked' : 'unchecked'"
    :class="
      cn(
        'peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50',
        modelValue ? 'bg-emerald-600 dark:bg-emerald-500' : 'bg-input dark:bg-muted',
        props.class,
      )
    "
    @click="toggle"
  >
    <span
      :data-state="modelValue ? 'checked' : 'unchecked'"
      :class="
        cn(
          'pointer-events-none block size-5 rounded-full bg-background shadow-sm ring-0 transition-transform',
          modelValue ? 'translate-x-5' : 'translate-x-0',
        )
      "
    ></span>
  </button>
</template>

<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { cn } from "@/composables/useUtils"

const props = withDefaults(
  defineProps<{
    modelValue?: boolean
    disabled?: boolean
    class?: HTMLAttributes["class"]
  }>(),
  {
    modelValue: false,
    disabled: false,
    class: "",
  },
)

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void
}>()

const toggle = () => {
  if (props.disabled) return
  emit("update:modelValue", !props.modelValue)
}
</script>
