<script setup lang="ts">
import type { DialogTriggerProps } from "reka-ui"
import { DialogTrigger, Primitive } from "reka-ui"

const props = defineProps<DialogTriggerProps>()

const ready = usePopupReady("dialog")
</script>

<template>
  <DialogTrigger
    v-if="ready"
    data-slot="dialog-trigger"
    v-bind="props"
  >
    <slot></slot>
  </DialogTrigger>
  <Primitive v-else data-slot="dialog-trigger" type="button" :as="props.as ?? 'button'" :as-child="props.asChild">
    <slot></slot>
  </Primitive>
</template>
