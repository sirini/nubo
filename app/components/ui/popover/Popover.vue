<script setup lang="ts">
import type { PopoverRootEmits, PopoverRootProps } from "reka-ui"
import { PopoverRoot, useForwardPropsEmits } from "reka-ui"

const props = defineProps<PopoverRootProps>()
const emits = defineEmits<PopoverRootEmits>()

const forwarded = useForwardPropsEmits(props, emits)

const ready = usePopupRoot("popover")
</script>

<template>
  <PopoverRoot
    v-if="ready"
    data-slot="popover"
    v-bind="forwarded"
  >
    <slot></slot>
  </PopoverRoot>
  <slot v-else></slot>
</template>
