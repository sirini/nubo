<template>
  <!-- 줄 맨 앞에서 빗금을 치면 나오는 블록 목록 -->
  <div
    v-if="slash && found.length"
    ref="menu"
    class="absolute z-30 max-h-72 w-60 overflow-y-auto rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg"
    :style="{ left: `${place.left}px`, top: `${place.top}px` }"
    role="listbox"
    :aria-label="t('block.insert')"
    @mousedown.prevent
  >
    <button
      v-for="(item, index) in found"
      :key="item.kind"
      type="button"
      role="option"
      :aria-selected="index === picked"
      class="flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-sm"
      :class="index === picked && 'bg-accent'"
      @mousemove="picked = index"
      @click="insert(item.kind)"
    >
      <component :is="item.icon" class="size-4 shrink-0 text-muted-foreground" />{{ t(item.label) }}
    </button>
  </div>

  <!-- 마우스를 올린 블록의 왼쪽 단추. 좁은 화면에서는 도구 줄의 단추를 쓴다. -->
  <div v-if="hover" class="absolute -left-14 z-20 hidden w-14 pr-1.5 lg:flex" :style="{ top: `${hover.top}px` }">
    <button type="button" :class="HANDLE" :title="t('block.insert')" :aria-label="t('block.insert')" @mousedown.prevent @click="start(hover.pos)">
      <PlusIcon class="size-4" />
    </button>
    <button
      type="button"
      draggable="true"
      :class="[HANDLE, 'cursor-grab']"
      :title="t('block.handle')"
      :aria-label="t('block.handle')"
      @dragstart="drag"
      @dragend="hover = null"
      @click="openMenu(hover.pos)"
    >
      <GripVerticalIcon class="size-4" />
    </button>
  </div>

  <DropdownMenu v-model:open="menuOpen" :modal="false">
    <DropdownMenuTrigger as-child>
      <span class="pointer-events-none absolute size-0" :style="anchor" aria-hidden="true"></span>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" class="w-52" @close-auto-focus="refocus">
      <DropdownMenuItem :disabled="!canUp" @select="change(moveBlock(target, -1))"><ArrowUpIcon />{{ t("block.up") }}</DropdownMenuItem>
      <DropdownMenuItem :disabled="!canDown" @select="change(moveBlock(target, 1))"><ArrowDownIcon />{{ t("block.down") }}</DropdownMenuItem>
      <DropdownMenuItem @select="change(copyBlock(target))"><CopyIcon />{{ t("block.copy") }}</DropdownMenuItem>
      <DropdownMenuSub v-if="turnable">
        <DropdownMenuSubTrigger class="gap-2"><RefreshCwIcon class="size-4 text-muted-foreground" />{{ t("block.turn") }}</DropdownMenuSubTrigger>
        <DropdownMenuSubContent class="max-h-80 overflow-y-auto">
          <DropdownMenuItem v-for="item in texts" :key="item.kind" @select="change(turnBlock(target, item.kind as TextBlock))">
            <component :is="item.icon" />{{ t(item.label) }}<CheckIcon v-if="item.kind === kind" class="ml-auto" />
          </DropdownMenuItem>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive" @select="change(removeBlock(target))"><Trash2Icon />{{ t("block.remove") }}</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>

  <Dialog v-model:open="choosingItem">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>{{ t("block.item") }}</DialogTitle>
        <DialogDescription>{{ t("block.itemHint") }}</DialogDescription>
      </DialogHeader>
      <ItemSearch id="block-item" :texts="itemTexts" @select="insertItem" />
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import type { Command, Editor } from "@tiptap/vue-3"
import { NodeSelection, Plugin, PluginKey } from "@tiptap/pm/state"
import {
  ArrowDownIcon, ArrowUpIcon, CheckIcon, CodeIcon, CopyIcon, GripVerticalIcon, Heading2Icon, Heading3Icon, ImageIcon, InfoIcon, LightbulbIcon, ListCollapseIcon,
  ListIcon, ListOrderedIcon, MinusIcon, PackageIcon, PilcrowIcon, PlusIcon, QuoteIcon, RefreshCwIcon, Table2Icon, Trash2Icon, TriangleAlertIcon, YoutubeIcon,
} from "lucide-vue-next"
import ItemSearch from "~/components/item/ItemSearch.vue"
import type { MessageKey } from "~/locales"
import type { Item } from "~/types/item"
import {
  canTurn, copyBlock, currentBlock, insertAtBlock, kindOf, moveBlock, readyBlock, removeBlock, slashAt, TEXT_BLOCKS, turnBlock, type BlockKind, type TextBlock,
} from "~/utils/blockTools"

const HANDLE = "grid size-6 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
// 찾는 말은 한글과 영어를 모두 받는다.
const ITEMS: { kind: BlockKind; label: MessageKey; icon: Component; words: string }[] = [
  { kind: "photo", label: "block.photo", icon: ImageIcon, words: "사진 이미지 그림 photo image picture" },
  { kind: "heading2", label: "block.heading2", icon: Heading2Icon, words: "제목 큰제목 heading title h2" },
  { kind: "heading3", label: "block.heading3", icon: Heading3Icon, words: "제목 작은제목 소제목 heading title h3" },
  { kind: "bulletList", label: "block.bulletList", icon: ListIcon, words: "목록 글머리 list bullet" },
  { kind: "orderedList", label: "block.orderedList", icon: ListOrderedIcon, words: "번호 목록 순서 list number ordered" },
  { kind: "quote", label: "block.quote", icon: QuoteIcon, words: "인용 quote" },
  { kind: "note", label: "block.note", icon: InfoIcon, words: "안내 상자 알림 note info callout" },
  { kind: "tip", label: "block.tip", icon: LightbulbIcon, words: "도움말 팁 상자 tip callout" },
  { kind: "warn", label: "block.warn", icon: TriangleAlertIcon, words: "주의 경고 상자 warning callout" },
  { kind: "details", label: "block.details", icon: ListCollapseIcon, words: "접는글 접기 펼치기 더보기 toggle details fold" },
  { kind: "video", label: "block.video", icon: YoutubeIcon, words: "동영상 영상 유튜브 video youtube" },
  { kind: "table", label: "block.table", icon: Table2Icon, words: "표 table" },
  { kind: "code", label: "block.code", icon: CodeIcon, words: "코드 code" },
  { kind: "divider", label: "block.divider", icon: MinusIcon, words: "구분선 줄 divider line hr" },
  { kind: "item", label: "block.item", icon: PackageIcon, words: "아이템 제품 물건 item product" },
  { kind: "paragraph", label: "block.paragraph", icon: PilcrowIcon, words: "본문 글 문단 text paragraph" },
]

const props = defineProps<{ editor: Editor; container: HTMLElement | null }>()
const emit = defineEmits<{ photo: []; video: [] }>()

const { t } = useI18n()
const { kinds, loadKinds } = useItemKinds()
const itemTexts = computed(() => ({
  empty: t("item.pickerEmpty"), requestDesc: t("item.requestDesc"), createSubmit: t("item.createSubmit"),
  requested: t("item.requestSent"), created: t("item.created"), listed: t("item.alreadyListed"),
}))
const texts = ITEMS.filter(({ kind }) => TEXT_BLOCKS.includes(kind as TextBlock))

// 빗금 메뉴
const slash = ref<{ from: number; to: number; query: string } | null>(null)
const dismissed = ref(-1)
const picked = ref(0)
const place = reactive({ left: 0, top: 0 })
const menu = ref<HTMLElement | null>(null)
const found = computed(() => {
  const query = slash.value?.query.toLowerCase() ?? ""
  return ITEMS.filter(({ kind, label, words }) => (kind !== "item" || kinds.value.length) && (!query || `${words} ${t(label)}`.toLowerCase().includes(query)))
})

const placeMenu = async () => {
  if (!slash.value || !props.container) return
  const caret = props.editor.view.coordsAtPos(slash.value.from)
  const box = props.container.getBoundingClientRect()
  place.left = Math.max(0, Math.min(caret.left - box.left, box.width - 244))
  place.top = caret.bottom - box.top + 6
  await nextTick()
  // 아래에 자리가 없으면 줄 위에 편다. 휴대전화에서는 글자판이 가린 만큼을 뺀다.
  const height = menu.value?.offsetHeight ?? 0
  const bottom = window.visualViewport ? window.visualViewport.offsetTop + window.visualViewport.height : window.innerHeight
  if (caret.bottom + height + 12 > bottom && caret.top - height > 120) place.top = caret.top - box.top - height - 6
}

const sync = ({ transaction }: { transaction?: { docChanged: boolean } } = {}) => {
  // 초점만 바뀐 때 단추를 지우면 누르던 단추가 사라진다.
  if (transaction?.docChanged) hover.value = null
  const next = props.editor.isFocused ? slashAt(props.editor.state) : null
  if (!next) dismissed.value = -1
  const opening = next && next.from !== slash.value?.from
  if (next?.query !== slash.value?.query) picked.value = 0
  slash.value = next && next.from !== dismissed.value ? next : null
  if (opening || slash.value) void placeMenu()
}
const close = () => (slash.value = null)

const insert = (kind: BlockKind) => {
  const { editor } = props
  const range = slash.value
  if (range) editor.chain().focus().deleteRange({ from: range.from, to: range.to }).run()
  slash.value = null
  const block = currentBlock(editor.state)
  if (!block) return
  if (kind === "photo") emit("photo")
  else if (kind === "video") emit("video")
  else if (kind === "item") choosingItem.value = true
  else if (kind === "table" || kind === "divider") insertAtBlock(editor, kind)
  else editor.commands.command(turnBlock(block.pos, kind))
}

const key = new PluginKey("nubo-slash")
const onKey = (event: KeyboardEvent) => {
  // 한글을 조합하는 동안의 Enter는 글자를 마치는 것이다.
  if (!slash.value || !found.value.length || event.isComposing || event.keyCode === 229) return false
  const count = found.value.length
  if (event.key === "ArrowDown") picked.value = (picked.value + 1) % count
  else if (event.key === "ArrowUp") picked.value = (picked.value + count - 1) % count
  else if (event.key === "Enter" || event.key === "Tab") insert(found.value[picked.value]!.kind)
  else if (event.key === "Escape") {
    dismissed.value = slash.value.from
    close()
  } else return false
  void nextTick(() => menu.value?.children[picked.value]?.scrollIntoView({ block: "nearest" }))
  return true
}

// 상자나 사진으로 끝난 글은 그 아래 빈 곳을 누르면 이어 쓸 줄을 만든다.
const writeBelow = (event: MouseEvent) => {
  const { state, view } = props.editor
  const last = state.doc.lastChild
  if (!last || last.isTextblock) return false
  const pos = state.doc.content.size - last.nodeSize
  const dom = view.nodeDOM(pos)
  if (!(dom instanceof HTMLElement) || event.clientY <= dom.getBoundingClientRect().bottom) return false
  return props.editor.chain().command(readyBlock(pos)).focus().run()
}

// 왼쪽 단추
const hover = ref<{ pos: number; top: number } | null>(null)
let leaving: ReturnType<typeof setTimeout> | undefined
let frame = 0
const track = (event: PointerEvent) => {
  if (event.pointerType !== "mouse" || (event.target as Element).closest?.("[role=toolbar]")) return
  clearTimeout(leaving)
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(() => {
    const { view, state, isDestroyed } = props.editor
    if (isDestroyed || !props.container) return
    const box = props.container.getBoundingClientRect()
    state.doc.forEach((_, pos) => {
      const dom = view.nodeDOM(pos)
      if (!(dom instanceof HTMLElement)) return
      const { top, bottom } = dom.getBoundingClientRect()
      if (event.clientY < top - 8 || event.clientY > bottom + 8) return
      // 제목처럼 줄이 높은 글에서도 첫 줄의 가운데에 맞춘다.
      const line = Math.min(parseFloat(getComputedStyle(dom).lineHeight) || 24, bottom - top)
      hover.value = { pos, top: top - box.top + line / 2 - 12 }
    })
  })
}
const leave = () => {
  leaving = setTimeout(() => (hover.value = null), 200)
}
const drag = (event: DragEvent) => {
  const { view, state } = props.editor
  const node = hover.value && state.doc.nodeAt(hover.value.pos)
  if (!node || !event.dataTransfer) return
  const selection = NodeSelection.create(state.doc, hover.value!.pos)
  const slice = selection.content()
  const { dom, text } = view.serializeForClipboard(slice)
  view.dispatch(state.tr.setSelection(selection))
  event.dataTransfer.clearData()
  event.dataTransfer.setData("text/html", dom.innerHTML)
  event.dataTransfer.setData("text/plain", text)
  event.dataTransfer.effectAllowed = "move"
  const picture = view.nodeDOM(selection.from)
  if (picture instanceof HTMLElement) event.dataTransfer.setDragImage(picture, 0, 0)
  view.dragging = { slice, move: true }
}

// 블록 메뉴
const menuOpen = ref(false)
const target = ref(0)
const anchor = ref<Record<string, string>>({})
const kind = ref<TextBlock | null>(null)
const turnable = ref(false)
const canUp = ref(false)
const canDown = ref(false)
const openMenu = (pos: number, at?: HTMLElement) => {
  const { state, view } = props.editor
  const node = state.doc.nodeAt(pos)
  const dom = at ?? view.nodeDOM(pos)
  if (!node || !(dom instanceof HTMLElement) || !props.container) return
  const box = props.container.getBoundingClientRect()
  const spot = dom.getBoundingClientRect()
  anchor.value = { left: `${at ? spot.left - box.left : -28}px`, top: `${(at ? spot.bottom : spot.top + 24) - box.top}px` }
  const index = state.doc.resolve(pos).index()
  target.value = pos
  kind.value = kindOf(node)
  turnable.value = canTurn(node)
  canUp.value = index > 0
  canDown.value = index < state.doc.childCount - 1
  menuOpen.value = true
}
const change = (command: Command) => props.editor.commands.command(command)
const refocus = (event: Event) => {
  event.preventDefault()
  props.editor.commands.focus(undefined, { scrollIntoView: false })
}
const start = (pos: number) => props.editor.chain().focus().command(readyBlock(pos)).insertContent("/").run()

// 도구 줄의 단추는 커서가 있는 블록에 쓴다.
const startHere = () => {
  const block = currentBlock(props.editor.state)
  if (block) start(block.pos)
}
const menuHere = (button: HTMLElement) => {
  const block = currentBlock(props.editor.state)
  if (block) openMenu(block.pos, button)
}
defineExpose({ startHere, menuHere })

const choosingItem = ref(false)
const insertItem = (item: Item) => {
  choosingItem.value = false
  const attrs = { href: `/item/${item.slug}`, name: recoverChars(item.name), brand: recoverChars(item.brand), image: item.image }
  props.editor.chain().focus().insertContent([{ type: "itemCard", attrs }, { type: "paragraph" }]).run()
}

onMounted(() => {
  loadKinds()
  // 다른 단축키보다 먼저 받아야 메뉴가 열린 동안 Enter가 줄을 바꾸지 않는다.
  props.editor.registerPlugin(new Plugin({ key, props: { handleKeyDown: (_, event) => onKey(event), handleClick: (_, __, event) => writeBelow(event) } }), (plugin, plugins) => [plugin, ...plugins])
  props.editor.on("transaction", sync)
  props.editor.on("blur", close)
})
// 편집기를 감싼 칸은 이 부품보다 늦게 정해진다.
useEventListener(() => props.container, "pointermove", track)
useEventListener(() => props.container, "pointerleave", leave)
onBeforeUnmount(() => {
  clearTimeout(leaving)
  cancelAnimationFrame(frame)
  props.editor.off("transaction", sync)
  props.editor.off("blur", close)
  if (!props.editor.isDestroyed) props.editor.unregisterPlugin(key)
})
</script>
