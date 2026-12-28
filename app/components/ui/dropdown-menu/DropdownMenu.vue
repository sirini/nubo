<script setup lang="ts">
import type { DropdownMenuRootEmits, DropdownMenuRootProps } from "reka-ui"
import { DropdownMenuRoot, useForwardPropsEmits } from "reka-ui"

const props = defineProps<DropdownMenuRootProps>()
const emits = defineEmits<DropdownMenuRootEmits>()

const forwarded = useForwardPropsEmits(props, emits)

const ready = usePopupRoot("dropdown-menu")
</script>

<template>
  <DropdownMenuRoot
    v-if="ready"
    v-slot="slotProps"
    data-slot="dropdown-menu"
    v-bind="forwarded"
  >
    <slot v-bind="slotProps" ></slot>
  </DropdownMenuRoot>
  <slot v-else :open="false" :close="() => {}"></slot>
</template>
