<script setup lang="ts">
import type { PopoverTriggerProps } from "reka-ui"
import { PopoverTrigger, Primitive } from "reka-ui"

const props = defineProps<PopoverTriggerProps>()

const ready = usePopupReady("popover")
</script>

<template>
  <PopoverTrigger
    v-if="ready"
    data-slot="popover-trigger"
    v-bind="props"
  >
    <slot></slot>
  </PopoverTrigger>
  <Primitive v-else data-slot="popover-trigger" type="button" :as="props.as ?? 'button'" :as-child="props.asChild">
    <slot></slot>
  </Primitive>
</template>
