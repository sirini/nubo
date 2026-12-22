<template>
  <div class="reaction-picker">
    <!-- 좋아요는 0개여도 항상 보이고, 나머지는 누가 남긴 것만 보인다 -->
    <button
      v-for="item in chips"
      :key="item"
      type="button"
      :class="['chip', { selected: isMine(item) }]"
      :title="itemTitle(item)"
      :aria-label="itemAria(item)"
      :aria-pressed="isMine(item)"
      @click="select(item)"
    >
      <HeartIcon v-if="item === 'like' && !isMine(item)" class="heart" aria-hidden="true" />
      <span v-else class="emoji" aria-hidden="true">{{ REACTION_ICONS[item] }}</span>
      <span v-if="state.reactions[item] > 0" class="count">{{ num(state.reactions[item]) }}</span>
    </button>

    <Popover :open="open" @update:open="onOpenChange">
      <PopoverTrigger as-child>
        <button
          type="button"
          class="chip trigger"
          :title="open ? undefined : t('reaction.add')"
          :aria-label="t('reaction.add')"
          @pointerdown="pressing = true"
          @pointerenter="onPointerEnter"
          @pointerleave="onPointerLeave"
          @click="pressing = false"
        >
          <SmilePlusIcon class="add" aria-hidden="true" />
          <span v-if="hiddenKinds > 0" class="count">+{{ hiddenKinds }}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        :side-offset="6"
        :collision-padding="12"
        class="w-max max-w-[calc(100vw-1.5rem)] p-2"
        @pointerenter="onPointerEnter"
        @pointerleave="onPointerLeave"
        @open-auto-focus="keepFocusWhenHovering"
        @close-auto-focus="keepFocusWhenHovering"
      >
        <div class="menu" role="group" :aria-label="t('reaction.select')">
          <button
            v-for="item in REACTIONS"
            :key="item"
            type="button"
            :class="['choice', { selected: isMine(item) }]"
            :aria-label="itemAria(item)"
            :aria-pressed="isMine(item)"
            @click="select(item)"
            @pointerenter="hinted = item"
            @focus="hinted = item"
          >
            <span aria-hidden="true">{{ REACTION_ICONS[item] }}</span>
          </button>
        </div>
        <p class="hint" aria-hidden="true">
          {{ hinted ? itemTitle(hinted) : t("reaction.hint") }}
        </p>
      </PopoverContent>
    </Popover>
  </div>
</template>

<script setup lang="ts">
import { HeartIcon, SmilePlusIcon } from "lucide-vue-next"
import { REACTIONS, REACTION_ICONS } from "~/types/reaction"
import type { Reaction, ReactionState } from "~/types/reaction"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/popover"

// max: 좋아요를 뺀 칩을 몇 개까지 펼칠지. 카드처럼 좁은 곳에서 쓴다.
const props = defineProps<{ state: ReactionState; disabled?: boolean; max?: number }>()
const emit = defineEmits<{ (event: "select", reaction: Reaction | null): void }>()
const { t } = useI18n()
const route = useRoute()

const isMine = (item: Reaction) => props.state.myReaction === item
const present = computed(() =>
  REACTIONS.filter((item) => item !== "like" && (props.state.reactions[item] > 0 || isMine(item))),
)
const chips = computed<Reaction[]>(() => {
  const max = props.max ?? present.value.length
  if (present.value.length <= max) return ["like", ...present.value]
  // 접을 때는 내 선택과 개수가 많은 종류를 남기되 표시 순서는 유지한다.
  const weight = (item: Reaction) => (isMine(item) ? Infinity : props.state.reactions[item])
  const kept = new Set([...present.value].sort((a, b) => weight(b) - weight(a)).slice(0, max))
  return ["like", ...present.value.filter((item) => kept.has(item))]
})
const hiddenKinds = computed(() => present.value.length + 1 - chips.value.length)

const itemText = (item: Reaction) => ({
  label: t(`reaction.${item}`),
  count: props.state.reactions[item],
})
const itemTitle = (item: Reaction) =>
  t(isMine(item) ? "reaction.itemTitleActive" : "reaction.itemTitle", itemText(item))
const itemAria = (item: Reaction) =>
  t(isMine(item) ? "reaction.itemAriaActive" : "reaction.itemAria", itemText(item))

const open = ref(false)
const hinted = ref<Reaction | null>(null)
// 마우스를 올려 연 동안에는 포커스를 뺏지 않고, 버튼을 누르면 닫지 않고 고정한다.
const hovering = ref(false)
const pressing = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

const onOpenChange = (next: boolean) => {
  if (!next && hovering.value && pressing.value) {
    hovering.value = false
    return
  }
  clearTimeout(timer)
  if (next) {
    hovering.value = false
    hinted.value = null
  }
  open.value = next
}
const onPointerEnter = (event: PointerEvent) => {
  if (event.pointerType !== "mouse") return
  clearTimeout(timer)
  if (open.value) return
  timer = setTimeout(() => {
    hovering.value = true
    hinted.value = null
    open.value = true
  }, 120)
}
const onPointerLeave = (event: PointerEvent) => {
  if (event.pointerType !== "mouse") return
  pressing.value = false
  clearTimeout(timer)
  if (open.value && hovering.value) timer = setTimeout(() => (open.value = false), 220)
}
const keepFocusWhenHovering = (event: Event) => {
  if (hovering.value) event.preventDefault()
}
onBeforeUnmount(() => clearTimeout(timer))

const select = (item: Reaction) => {
  clearTimeout(timer)
  open.value = false
  if (props.disabled) {
    void navigateTo({ path: "/auth/login", query: { redirect: route.fullPath } })
    return
  }
  emit("select", isMine(item) ? null : item)
}
</script>

<style scoped>
.reaction-picker { display: inline-flex; flex-wrap: wrap; align-items: center; gap: .375rem; }
.chip, .choice { display: inline-flex; align-items: center; justify-content: center; color: inherit; line-height: 1; cursor: pointer; }
.chip { height: 2rem; min-width: 2.5rem; gap: .375rem; padding: 0 .625rem; border: 1px solid transparent; border-radius: .5rem; background: color-mix(in srgb, currentColor 7%, transparent); font-size: .8125rem; }
.chip:hover { border-color: color-mix(in srgb, currentColor 35%, transparent); }
.chip.selected { border-color: var(--primary); background: color-mix(in srgb, var(--primary) 16%, transparent); }
.chip:focus-visible, .choice:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
.emoji { font-size: 1rem; }
.heart { width: 1.0625rem; height: 1.0625rem; }
.add { width: 1.125rem; height: 1.125rem; }
.count { font-weight: 600; font-variant-numeric: tabular-nums; }
.trigger { opacity: .8; }
.trigger:hover, .trigger[data-state="open"] { opacity: 1; }
.menu { display: grid; grid-template-columns: repeat(5, 2.75rem); gap: .125rem; }
.choice { width: 2.75rem; height: 2.75rem; border-radius: .5rem; font-size: 1.5rem; }
.choice:hover { background: color-mix(in srgb, currentColor 10%, transparent); }
.choice.selected { background: color-mix(in srgb, var(--primary) 20%, transparent); box-shadow: inset 0 0 0 1px var(--primary); }
.hint { margin-top: .375rem; border-top: 1px solid var(--border); padding: .5rem .25rem .125rem; font-size: .8125rem; line-height: 1.25rem; color: var(--muted-foreground); }
@media (min-width: 40rem) { .menu { grid-template-columns: repeat(10, 2.5rem); } .choice { width: 2.5rem; height: 2.5rem; font-size: 1.375rem; } }
@media (prefers-reduced-motion: no-preference) {
  .choice > span { transition: transform 120ms ease-out; }
  .choice:hover > span { transform: scale(1.2); }
  .chip.selected .emoji { animation: reaction-pop 220ms ease-out; }
}
@keyframes reaction-pop { from { transform: scale(.6); } 60% { transform: scale(1.25); } }
</style>
