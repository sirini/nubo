<template>
  <div class="reaction-picker">
    <Popover v-model:open="open">
      <PopoverTrigger as-child>
        <button
          type="button"
          class="trigger"
          :title="current ? t('reaction.current', { label: t(`reaction.${current}`) }) : t('reaction.select')"
          :aria-label="current ? t('reaction.selectCurrent', { label: t(`reaction.${current}`) }) : t('reaction.select')"
        >
          <span aria-hidden="true">{{ current ? meta[current].icon : "🙂" }}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" class="w-max max-w-[calc(100vw-2rem)] p-2">
        <div class="menu" role="group" :aria-label="t('reaction.select')">
          <button
            v-for="item in REACTIONS"
            :key="item"
            type="button"
            :title="state.myReaction === item ? t('reaction.itemTitleActive', { label: t(`reaction.${item}`), count: state.reactions[item] }) : t('reaction.itemTitle', { label: t(`reaction.${item}`), count: state.reactions[item] })"
            :aria-pressed="state.myReaction === item"
            :aria-label="state.myReaction === item ? t('reaction.itemAriaActive', { label: t(`reaction.${item}`), count: state.reactions[item] }) : t('reaction.itemAria', { label: t(`reaction.${item}`), count: state.reactions[item] })"
            :class="['choice', { selected: state.myReaction === item }]"
            @click="select(item)"
          >
            <span aria-hidden="true">{{ meta[item].icon }}</span>
          </button>
        </div>
      </PopoverContent>
    </Popover>
  </div>
</template>

<script setup lang="ts">
import { REACTIONS, REACTION_META as meta } from "~/types/reaction"
import type { Reaction, ReactionState } from "~/types/reaction"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/popover"

const props = defineProps<{ state: ReactionState; disabled?: boolean }>()
const emit = defineEmits<{ (event: "select", reaction: Reaction | null): void }>()
const { t } = useI18n()
const open = ref(false)
const route = useRoute()

const current = computed(() => props.state.myReaction)
const navigateToLogin = () => navigateTo({ path: "/auth/login", query: { redirect: route.fullPath } })
const select = (reaction: Reaction | null) => {
  open.value = false
  if (props.disabled) {
    void navigateToLogin()
    return
  }
  emit("select", reaction === current.value ? null : reaction)
}
</script>

<style scoped>
.trigger, .choice { display: inline-flex; align-items: center; justify-content: center; border: 1px solid color-mix(in srgb, currentColor 20%, transparent); border-radius: 999px; background: transparent; color: inherit; line-height: 1; }
.trigger { width: 2.25rem; height: 2.25rem; font-size: 1.25rem; }
.choice { width: 2.5rem; height: 2.5rem; font-size: 1.35rem; }
.trigger:hover, .choice:hover { background: color-mix(in srgb, currentColor 8%, transparent); }
.trigger:focus-visible, .choice:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
.menu { display: grid; grid-template-columns: repeat(5, 2.5rem); gap: .375rem; }
.selected { border-width: 2px; background: color-mix(in srgb, currentColor 10%, transparent); }
</style>
