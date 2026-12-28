<script setup lang="ts">
import { DialogTrigger, type DialogTriggerProps, Primitive } from 'reka-ui'

const props = defineProps<DialogTriggerProps>()

const ready = usePopupReady("sheet")
</script>

<template>
  <DialogTrigger
    v-if="ready"
    data-slot="sheet-trigger"
    v-bind="props"
  >
    <slot ></slot>
  </DialogTrigger>
  <Primitive v-else data-slot="sheet-trigger" type="button" :as="props.as ?? 'button'" :as-child="props.asChild">
    <slot></slot>
  </Primitive>
</template>
