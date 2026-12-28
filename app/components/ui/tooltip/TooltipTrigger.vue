<script setup lang="ts">
import { TooltipTrigger, type TooltipTriggerProps, Primitive } from 'reka-ui'

const props = defineProps<TooltipTriggerProps>()

const ready = usePopupReady("tooltip")
</script>

<template>
  <TooltipTrigger
    v-if="ready"
    data-slot="tooltip-trigger"
    v-bind="props"
  >
    <slot ></slot>
  </TooltipTrigger>
  <Primitive v-else data-slot="tooltip-trigger" type="button" :as="props.as ?? 'button'" :as-child="props.asChild">
    <slot></slot>
  </Primitive>
</template>
