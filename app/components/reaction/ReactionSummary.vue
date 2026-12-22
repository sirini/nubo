<template>
  <span class="reaction-summary">
    <template v-if="visible.length">
      <span v-for="item in visible" :key="item" :title="t(`reaction.${item}`)">
        <span aria-hidden="true">{{ REACTION_ICONS[item] }}</span>
        <span class="sr-only">{{ t(`reaction.${item}`) }}</span>
        {{ state.reactions[item] }}
      </span>
      <span v-if="hidden > 0">{{ t("reaction.moreCount", { count: hidden }) }}</span>
    </template>
  </span>
</template>

<script setup lang="ts">
import { REACTIONS, REACTION_ICONS } from "~/types/reaction"
import type { ReactionState } from "~/types/reaction"

const props = defineProps<{ state: ReactionState; max?: number }>()
const { t } = useI18n()
const visibleCount = computed(() => props.max ?? 3)
// 자리가 좁으므로 많이 받은 종류부터 보여 준다.
const present = computed(() =>
  REACTIONS.filter((item) => props.state.reactions[item] > 0).sort(
    (a, b) => props.state.reactions[b] - props.state.reactions[a],
  ),
)
const visible = computed(() => present.value.slice(0, visibleCount.value))
const hidden = computed(() => present.value.length - visible.value.length)
</script>

<style scoped>
.reaction-summary { display: inline-flex; gap: .45rem; align-items: center; color: inherit; opacity: .9; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); }
</style>
