<script setup lang="ts">
import { DialogRoot, type DialogRootEmits, type DialogRootProps, useForwardPropsEmits } from 'reka-ui'

const props = defineProps<DialogRootProps>()
const emits = defineEmits<DialogRootEmits>()

const forwarded = useForwardPropsEmits(props, emits)

const ready = usePopupRoot("sheet")
</script>

<template>
  <DialogRoot
    v-if="ready"
    data-slot="sheet"
    v-bind="forwarded"
  >
    <slot ></slot>
  </DialogRoot>
  <slot v-else></slot>
</template>
