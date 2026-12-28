<script setup lang="ts">
import type { AlertDialogEmits, AlertDialogProps } from "reka-ui"
import { AlertDialogRoot, useForwardPropsEmits } from "reka-ui"

const props = defineProps<AlertDialogProps>()
const emits = defineEmits<AlertDialogEmits>()

const forwarded = useForwardPropsEmits(props, emits)

const ready = usePopupRoot("alert-dialog")
</script>

<template>
  <AlertDialogRoot v-if="ready" v-slot="slotProps" data-slot="alert-dialog" v-bind="forwarded">
    <slot v-bind="slotProps" ></slot>
  </AlertDialogRoot>
  <slot v-else :open="false" :close="() => {}"></slot>
</template>
