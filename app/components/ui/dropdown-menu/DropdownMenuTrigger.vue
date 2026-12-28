<script setup lang="ts">
import type { DropdownMenuTriggerProps } from "reka-ui"
import { DropdownMenuTrigger, useForwardProps, Primitive } from "reka-ui"

const props = defineProps<DropdownMenuTriggerProps>()

const forwardedProps = useForwardProps(props)

const ready = usePopupReady("dropdown-menu")
</script>

<template>
  <DropdownMenuTrigger
    v-if="ready"
    data-slot="dropdown-menu-trigger"
    v-bind="forwardedProps"
  >
    <slot ></slot>
  </DropdownMenuTrigger>
  <Primitive v-else data-slot="dropdown-menu-trigger" type="button" :as="props.as ?? 'button'" :as-child="props.asChild">
    <slot></slot>
  </Primitive>
</template>
