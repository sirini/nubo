<script setup lang="ts">
import type { PopoverAnchorProps } from "reka-ui"
import { PopoverAnchor, Primitive } from "reka-ui"

const props = defineProps<PopoverAnchorProps>()

const ready = usePopupReady("popover")
</script>

<template>
  <PopoverAnchor
    v-if="ready"
    data-slot="popover-anchor"
    v-bind="props"
  >
    <slot></slot>
  </PopoverAnchor>
  <Primitive v-else data-slot="popover-anchor" :as="props.as" :as-child="props.asChild">
    <slot></slot>
  </Primitive>
</template>
