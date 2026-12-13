<template>
  <VeeField v-slot="{ field, errors }" :name="name">
    <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      <FieldLabel :for="name" :class="[labelWidth, 'justify-start text-muted-foreground sm:justify-end']">
        {{ label }}
      </FieldLabel>

      <div :class="inputClass">
        <slot :field="field" :errors="errors">
          <Select
            :model-value="field.value"
            @update:model-value="field.onChange"
            @blur="field.onBlur"
          >
            <SelectTrigger :id="name" :aria-invalid="!!errors.length">
              <SelectValue :placeholder="placeholder" />
            </SelectTrigger>
            <SelectContent position="item-aligned">
              <SelectItem v-for="(item, idx) in items" :key="idx" :value="item.value">{{
                item.name
              }}</SelectItem>
            </SelectContent>
          </Select>
        </slot>
      </div>

      <FieldDescription class="flex-1">
        <span v-if="!errors.length" class="text-muted-foreground">
          {{ description }}
        </span>
        <span v-else class="text-red-400 font-medium">{{ errors[0] }}</span>
      </FieldDescription>
    </div>
  </VeeField>
</template>

<script setup lang="ts">
import { Field as VeeField } from "vee-validate"

withDefaults(
  defineProps<{
    name: string
    label: string
    items: { name: string; value: string | number }[]
    description?: string
    placeholder?: string
    labelWidth?: string
    inputClass?: string
  }>(),
  {
    description: "",
    placeholder: "게시판",
    labelWidth: "w-full sm:w-16",
    inputClass: "w-full sm:max-w-28",
  },
)
</script>
