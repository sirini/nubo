<script setup lang="ts">
import type { AlertDialogTriggerProps } from "reka-ui"
import { AlertDialogTrigger, Primitive } from "reka-ui"

const props = defineProps<AlertDialogTriggerProps>()

const ready = usePopupReady("alert-dialog")
</script>

<template>
  <AlertDialogTrigger v-if="ready" data-slot="alert-dialog-trigger" v-bind="props">
    <slot ></slot>
  </AlertDialogTrigger>
  <Primitive v-else data-slot="alert-dialog-trigger" type="button" :as="props.as ?? 'button'" :as-child="props.asChild">
    <slot></slot>
  </Primitive>
</template>
