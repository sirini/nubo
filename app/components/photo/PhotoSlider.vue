<template>
  <label class="grid grid-cols-[4.5rem_1fr_3rem] items-center gap-3 text-xs">
    <span class="text-muted-foreground">{{ label }}</span>
    <input
      class="h-6 w-full cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-50"
      type="range"
      :min="min"
      :max="max"
      :step="step"
      :value="modelValue"
      :disabled="disabled"
      :aria-valuetext="text"
      @input="emit('update:modelValue', Number(($event.target as HTMLInputElement).value))"
    />
    <span class="text-right tabular-nums">{{ text }}</span>
  </label>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue: number
    label: string
    min: number
    max: number
    step?: number
    text: string
    disabled?: boolean
  }>(),
  { step: 1, disabled: false },
)
const emit = defineEmits<{ "update:modelValue": [value: number] }>()
</script>
