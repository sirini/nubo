<script setup lang="ts">
import { TooltipRoot, type TooltipRootEmits, type TooltipRootProps, useForwardPropsEmits } from 'reka-ui'

const props = defineProps<TooltipRootProps>()
const emits = defineEmits<TooltipRootEmits>()

const forwarded = useForwardPropsEmits(props, emits)

const ready = usePopupRoot("tooltip")
</script>

<template>
  <TooltipRoot
    v-if="ready"
    data-slot="tooltip"
    v-bind="forwarded"
  >
    <slot ></slot>
  </TooltipRoot>
  <slot v-else></slot>
</template>
