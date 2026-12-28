<script setup lang="ts">
import type { DialogRootEmits, DialogRootProps } from "reka-ui"
import { DialogRoot, useForwardPropsEmits } from "reka-ui"

const props = defineProps<DialogRootProps>()
const emits = defineEmits<DialogRootEmits>()

const forwarded = useForwardPropsEmits(props, emits)

const ready = usePopupRoot("dialog")
</script>

<template>
  <DialogRoot
    v-if="ready"
    data-slot="dialog"
    v-bind="forwarded"
  >
    <slot></slot>
  </DialogRoot>
  <slot v-else></slot>
</template>
