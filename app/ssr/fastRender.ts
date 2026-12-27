import ReactionPicker from "~/components/reaction/ReactionPicker.vue"
import ReactionSummary from "~/components/reaction/ReactionSummary.vue"
import StickerPicker from "~/components/sticker/StickerPicker.vue"
import UserMemo from "~/components/user/UserMemo.vue"
import { AvatarFallback as RekaAvatarFallback, AvatarImage as RekaAvatarImage, AvatarRoot, Primitive } from "reka-ui"
import { Comment, Fragment, isVNode, mergeProps, type ComponentInternalInstance, type VNode } from "vue"
import { ssrRenderAttrs, ssrRenderSlot, ssrRenderVNode } from "vue/server-renderer"
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from "~/components/ui/alert-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar"
import { Button, buttonVariants, type ButtonVariants } from "~/components/ui/button"
import { Dialog, DialogContent, DialogTrigger } from "~/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "~/components/ui/dropdown-menu"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/popover"
import { Sheet, SheetContent, SheetTrigger } from "~/components/ui/sheet"
import { Toaster } from "~/components/ui/sonner"
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/components/ui/table"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "~/components/ui/tooltip"
import { cn } from "~/composables/useUtils"
import { REACTIONS, type ReactionState } from "~/types/reaction"

/**
 * 자주 쓰는 작은 부품을 서버에서 컴포넌트 인스턴스 없이 바로 HTML로 쓴다.
 *
 * 글 하나를 그릴 때 부품이 200개쯤 만들어지는데 대부분은 버튼, 아이콘, 닫힌 팝업의 껍데기다.
 * 결과는 Vue가 그린 것과 같아야 한다. 하이드레이션은 원래 부품으로 하므로 주석 노드까지 맞춘다.
 * 여기서 다루지 못하는 쓰임은 undefined를 돌려주고 Vue가 평소처럼 그린다.
 * nuxt.config.ts의 serverPatches가 Vue 서버 렌더러에서 이 함수를 부르게 한다.
 */
type Parent = ComponentInternalInstance | null
type Buffer = unknown[] & { hasAsync?: boolean }
type Push = (item: unknown) => void
type Props = Record<string, unknown>
type Slots = Record<string, (...args: unknown[]) => unknown> & { _?: number }
type Renderer = (vnode: VNode, parent: Parent, slotScopeId?: string) => Buffer
type FastRender = (push: Push, props: Props, slots: Slots | null, parent: Parent, scopes: Props | undefined) => boolean

const SELF_CLOSING = new Set(["area", "img", "input"])
const PLAIN_TAG = /^[a-z][a-z0-9]*$/
const UNSAFE_TAG = /^(?:script|iframe|frame|frameset|object|embed|applet|base|link|meta|noscript|template)$/
const NATIVE_DISABLED = /^(?:button|input|select|textarea|fieldset|optgroup|option)$/

const createBuffer = () => {
  const buffer: Buffer = []
  let appendable = false
  const push: Push = (item) => {
    const isText = typeof item === "string"
    if (appendable && isText) {
      buffer[buffer.length - 1] += item as string
      return
    }
    buffer.push(item)
    appendable = isText
    if (item instanceof Promise || (Array.isArray(item) && (item as Buffer).hasAsync)) buffer.hasAsync = true
  }
  return { buffer, push }
}

const renderSlot = (push: Push, slots: Slots | null, parent: Parent, slotProps: Props = {}) =>
  ssrRenderSlot((slots ?? {}) as never, "default", slotProps as never, null as never, push as never, parent as never)

/** 조각 표시 없이 슬롯의 내용만 쓴다. */
const renderContents = (push: Push, slots: Slots | null, parent: Parent) => {
  const nodes = slots?.default?.({}, push, parent, "")
  if (Array.isArray(nodes)) for (const node of nodes) ssrRenderVNode(push as never, node as VNode, parent as never)
}

/** 부품의 뿌리에 붙는 scoped 스타일 표시. Vue의 renderComponentSubTree와 같은 규칙이다. */
const rootScopes = (vnode: VNode, parent: Parent, slotScopeId?: string): Props | undefined => {
  let scopes: Props | undefined
  let current = vnode
  let above = parent
  for (;;) {
    const id = (current as VNode & { scopeId?: string | null }).scopeId
    if (id) (scopes ??= {})[id] = ""
    if (!above?.subTree || above.subTree !== current) break
    current = above.vnode
    above = above.parent
  }
  for (const id of slotScopeId?.trim().split(" ") ?? []) if (id) (scopes ??= {})[id] = ""
  return scopes
}

const flatten = (nodes: unknown): VNode[] =>
  (Array.isArray(nodes) ? nodes : [nodes]).flatMap((node) => {
    if (!isVNode(node)) return Array.isArray(node) ? flatten(node) : []
    return node.type === Fragment ? flatten(node.children) : [node]
  })

const isTrue = (value: unknown) => value === "" || value === true

/** reka-ui의 Primitive. nested는 부품들이 슬롯을 넘겨주며 겹친 조각의 수다. */
const renderPrimitive = (push: Push, as: unknown, asChild: boolean, attrs: Props, slots: Slots | null, parent: Parent, nested = 1): boolean => {
  if (asChild) {
    if (!slots?.default) return false
    const nodes = flatten(slots.default())
    const index = nodes.findIndex((node) => node.type !== Comment)
    const child = nodes[index]
    if (!child || nodes.length > 1) return false
    const props = child.props ? mergeProps(attrs, child.props) : { ...attrs }
    if (child.props) delete props.ref
    if (isTrue(props.disabled)) return false
    if (props.disabled === false && typeof child.type === "string") props.disabled = undefined
    ssrRenderVNode(push as never, { ...child, props } as never, parent as never)
    return true
  }
  if (typeof as !== "string" || !PLAIN_TAG.test(as) || UNSAFE_TAG.test(as)) return false
  if (isTrue(attrs.disabled) && !NATIVE_DISABLED.test(as)) return false
  if ("innerHTML" in attrs || "textContent" in attrs || as === "textarea") return false
  push(`<${as}${ssrRenderAttrs(attrs, as)}>`)
  if (SELF_CLOSING.has(as)) return true
  for (let i = 1; i < nested; i++) push("<!--[-->")
  if (nested) renderSlot(push, slots, parent)
  else renderContents(push, slots, parent)
  for (let i = 1; i < nested; i++) push("<!--]-->")
  push(`</${as}>`)
  return true
}

/** 부품이 props로 받는 값을 뺀 나머지. 뒤에 오는 값이 앞의 값을 덮고 class와 style은 합친다. */
const withAttrs = (own: Props, props: Props, taken: Set<string>, scopes?: Props): Props => {
  let merge = false
  const rest: Props = {}
  for (const key in props) {
    if (taken.has(key)) continue
    if (key === "class" || key === "style") merge = true
    rest[key] = props[key]
  }
  return merge ? mergeProps(own, rest, scopes ?? {}) : { ...own, ...rest, ...scopes }
}

const asChildOf = (props: Props) => isTrue(props.asChild) || isTrue(props["as-child"])

const PRIMITIVE_PROPS = new Set(["as", "asChild", "as-child"])
const BUTTON_PROPS = new Set([...PRIMITIVE_PROPS, "variant", "size", "class"])
const AVATAR_PROPS = new Set(["class"])
const IMAGE_PROPS = new Set([...PRIMITIVE_PROPS, "src", "referrerPolicy", "referrer-policy", "crossOrigin", "cross-origin"])
const FALLBACK_PROPS = new Set([...PRIMITIVE_PROPS, "delayMs", "delay-ms", "class"])

const buttonClasses = new Map<string, string>()
const buttonClass = (variant: ButtonVariants["variant"], size: ButtonVariants["size"], extra: unknown) => {
  if (extra !== undefined && extra !== null && typeof extra !== "string") return cn(buttonVariants({ variant, size }), extra as string)
  const key = `${variant}|${size}|${extra ?? ""}`
  let value = buttonClasses.get(key)
  if (value === undefined) {
    if (buttonClasses.size >= 1000) buttonClasses.clear()
    buttonClasses.set(key, (value = cn(buttonVariants({ variant, size }), extra as string)))
  }
  return value
}

const primitive: FastRender = (push, props, slots, parent, scopes) =>
  renderPrimitive(push, props.as ?? "div", asChildOf(props), withAttrs({}, props, PRIMITIVE_PROPS, scopes), slots, parent, 0)

const button: FastRender = (push, props, slots, parent, scopes) => {
  const { variant, size } = props as Pick<ButtonVariants, "variant" | "size">
  const own: Props = { "data-slot": "button", class: buttonClass(variant, size, props.class) }
  if (variant === undefined || variant === "default") own.style = { color: "var(--primary-foreground)" }
  return renderPrimitive(push, props.as ?? "button", asChildOf(props), withAttrs(own, props, BUTTON_PROPS, scopes), slots, parent)
}

/** 닫힌 팝업의 여는 버튼. 서버에서는 언제나 닫혀 있다(usePopupReady). */
const trigger = (name: string): FastRender => (push, props, slots, parent, scopes) => {
  // 여는 버튼의 disabled와 reference는 props로 선언되어 있어 HTML에 나오지 않는다.
  if ("disabled" in props || "reference" in props) return false
  return renderPrimitive(push, props.as ?? "button", asChildOf(props), withAttrs({ "data-slot": name, type: "button" }, props, PRIMITIVE_PROPS, scopes), slots, parent)
}

const passThrough = (slotProps?: Props): FastRender => (push, _props, slots, parent) => {
  renderSlot(push, slots, parent, slotProps)
  return true
}

const closed: FastRender = (push) => {
  push("<!---->")
  return true
}

const provider: FastRender = (push, _props, slots, parent) => {
  push("<!--[-->")
  renderSlot(push, slots, parent)
  push("<!--]-->")
  return true
}

const avatarRoot = (ui: boolean): FastRender => (push, props, slots, parent, scopes) => {
  const own = ui ? { "data-slot": "avatar", class: cn("relative flex size-8 shrink-0 overflow-hidden rounded-full", props.class as string) } : {}
  if (asChildOf(props)) return false
  return renderPrimitive(push, props.as ?? "span", false, withAttrs(own, props, ui ? AVATAR_PROPS : PRIMITIVE_PROPS, scopes), slots, parent, ui ? 2 : 1)
}

// 사진은 브라우저에서 다 받은 뒤에 보인다. 서버는 숨긴 상태로 그린다.
const avatarImage = (ui: boolean): FastRender => (push, props, slots, parent, scopes) => {
  const own: Props = {
    role: "img",
    src: props.src,
    referrerpolicy: props.referrerPolicy ?? props["referrer-policy"],
    crossorigin: props.crossOrigin ?? props["cross-origin"],
    ...(ui ? { "data-slot": "avatar-image", class: "aspect-square size-full object-cover" } : {}),
  }
  const attrs = mergeProps(withAttrs(own, props, IMAGE_PROPS, scopes), { style: { display: "none" } })
  return renderPrimitive(push, props.as ?? "img", asChildOf(props), attrs, slots, parent, ui ? 2 : 1)
}

const avatarFallback = (ui: boolean): FastRender => (push, props, slots, parent, scopes) => {
  if (props.delayMs !== undefined || props["delay-ms"] !== undefined) return closed(push, props, slots, parent, scopes)
  const own: Props = ui ? { "data-slot": "avatar-fallback" } : {}
  if (ui) own.class = cn("bg-muted flex size-full items-center justify-center rounded-full", props.class as string)
  const taken = ui ? FALLBACK_PROPS : new Set([...FALLBACK_PROPS].filter((key) => key !== "class"))
  return renderPrimitive(push, props.as ?? "span", asChildOf(props), withAttrs(own, props, taken, scopes), slots, parent, ui ? 2 : 1)
}

// 사진과 대신 보일 글자는 Vue로 그리려면 Avatar가 넘겨주는 값이 필요하다. 지름길로 그린 Avatar 안에서는
// 그 값이 없으므로, 다룰 수 없는 쓰임은 비워 두고 브라우저가 채우게 한다.
const avatarParts = new Set<unknown>([AvatarImage, AvatarFallback, RekaAvatarImage, RekaAvatarFallback])

const CLASS_PROP = new Set(["class"])
// 태그 하나와 슬롯 하나로 된 표의 부품. 목록 화면은 칸이 글 수의 다섯 배다.
type TablePart = { tag: string; name: string; base: string; opened: Map<string, string> }
const tableParts = new Map<unknown, TablePart>()
const tablePart = (type: unknown, tag: string, name: string, base: string): [unknown, FastRender] => {
  tableParts.set(type, { tag, name, base, opened: new Map() })
  return [type, (push, props, slots, parent, scopes) =>
    renderPrimitive(push, tag, false, withAttrs({ "data-slot": name, class: cn(base, props.class as string) }, props, CLASS_PROP, scopes), slots, parent, 1)]
}
/** class만 있는 흔한 칸은 여는 태그를 통째로 기억해 둔다. */
const renderTablePart = (part: TablePart, props: Props | null, slots: Slots | null, parent: Parent): Buffer | undefined => {
  for (const name in props) if (name !== "class" || typeof props[name] !== "string") return
  const extra = (props?.class as string | undefined) ?? ""
  let open = part.opened.get(extra)
  if (open === undefined) {
    if (part.opened.size >= 500) part.opened.clear()
    part.opened.set(extra, (open = `<${part.tag}${ssrRenderAttrs({ "data-slot": part.name, class: cn(part.base, extra) })}>`))
  }
  const { buffer, push } = createBuffer()
  push(open)
  renderSlot(push, slots, parent)
  push(`</${part.tag}>`)
  return buffer
}
const CELL = "[&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]"

const fast = new Map<unknown, FastRender>([
  tablePart(TableHeader, "thead", "table-header", "[&_tr]:border-b"),
  tablePart(TableBody, "tbody", "table-body", "[&_tr:last-child]:border-0"),
  tablePart(TableRow, "tr", "table-row", "hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors"),
  tablePart(TableHead, "th", "table-head", `text-foreground h-10 px-2 text-left align-middle font-medium whitespace-nowrap ${CELL}`),
  tablePart(TableCell, "td", "table-cell", `p-2 align-middle whitespace-nowrap ${CELL}`),
  [Primitive, primitive],
  [Button, button],
  [TooltipProvider, provider],
  [Tooltip, passThrough()],
  [Popover, passThrough()],
  [Dialog, passThrough()],
  [Sheet, passThrough()],
  [DropdownMenu, passThrough({ open: false, close: () => {} })],
  [AlertDialog, passThrough({ open: false, close: () => {} })],
  [TooltipTrigger, trigger("tooltip-trigger")],
  [PopoverTrigger, trigger("popover-trigger")],
  [DialogTrigger, trigger("dialog-trigger")],
  [SheetTrigger, trigger("sheet-trigger")],
  [DropdownMenuTrigger, trigger("dropdown-menu-trigger")],
  [AlertDialogTrigger, trigger("alert-dialog-trigger")],
  ...[TooltipContent, PopoverContent, DropdownMenuContent, DialogContent, SheetContent, AlertDialogContent].map((item) => [item, closed] as const),
  [Avatar, avatarRoot(true)],
  [AvatarImage, avatarImage(true)],
  [AvatarFallback, avatarFallback(true)],
  [AvatarRoot, avatarRoot(false)],
  [RekaAvatarImage, avatarImage(false)],
  [RekaAvatarFallback, avatarFallback(false)],
])

// 언어와 값이 같으면 언제나 같은 HTML이 나오는 부품은 Vue가 한 번 그린 것을 다시 쓴다.
// 이름은 HTML에 영향을 주는 속성이다. 여기 없는 속성이 있거나 값이 단순하지 않으면 Vue가 그린다.
// 부품이 쓰는 스타일과 스크립트도 화면에 실리도록 그릴 때 등록한 파일 이름을 함께 기억한다.
type Repeated = { saved: Map<string, { html: string; modules: string[] }>; key: (props: Props) => string | undefined }
type SsrApp = { $nuxt?: { payload: { state: Record<string, unknown> }; ssrContext?: { modules?: Set<string> } } }
const plainKey = (props: Props, except: string[] = []) => {
  let key = ""
  for (const name in props) {
    const value = props[name]
    if (except.includes(name) || typeof value === "function") continue
    if (value !== null && typeof value === "object") return
    key += `\n${name}=${typeof value}:${value}`
  }
  return key
}
const reactionKey = (props: Props) => {
  const state = props.state as ReactionState | undefined
  const rest = plainKey(props, ["state"])
  if (!state?.reactions || rest === undefined) return
  let key = `${rest}\n${state.myReaction}`
  for (const name of REACTIONS) if (state.reactions[name]) key += `,${name}${state.reactions[name]}`
  return key
}
const repeated = new Map<unknown, Repeated>([
  // 메모는 브라우저가 불러오므로(useUserMemoStore) 서버에서는 늘 비어 있다. 쓰는 단추가 나오는 자리만 Vue가 그린다.
  [UserMemo, { saved: new Map(), key: (props) => (props.editable === undefined || props.editable === false ? "" : undefined) }],
  [ReactionPicker, { saved: new Map(), key: reactionKey }],
  [ReactionSummary, { saved: new Map(), key: reactionKey }],
  // 내 이모티콘도 브라우저가 불러온다(useStickerStore).
  [StickerPicker, { saved: new Map(), key: plainKey }],
  [Toaster, { saved: new Map(), key: plainKey }],
])

const renderRepeated = ({ saved, key }: Repeated, vnode: VNode, parent: Parent, slotScopeId: string | undefined, render: Renderer) => {
  const nuxt = (parent?.appContext.app as SsrApp | undefined)?.$nuxt
  const locale = nuxt?.payload.state["$snubo-locale-state"]
  const context = nuxt?.ssrContext
  if (typeof locale !== "string" || !context?.modules || vnode.children) return
  const own = key(vnode.props ?? {})
  if (own === undefined) return
  const id = `${locale}|${Object.keys(rootScopes(vnode, parent, slotScopeId) ?? {}).join(" ")}${own}`
  const found = saved.get(id)
  if (found) {
    for (const file of found.modules) context.modules.add(file)
    return [found.html]
  }
  const modules = context.modules
  context.modules = new Set()
  const added = context.modules
  let parts: unknown[]
  try {
    parts = render(vnode, parent, slotScopeId).flat(Infinity)
  } finally {
    context.modules = modules
    for (const file of added) modules.add(file)
  }
  if (!parts.every((part) => typeof part === "string")) return parts as Buffer
  if (saved.size >= 500) saved.clear()
  saved.set(id, { html: parts.join(""), modules: [...added] })
  return [parts.join("")]
}

// 같은 아이콘은 같은 값이면 언제나 같은 SVG이므로 한 번만 그린다.
const icons = new WeakMap<object, Map<string, string> | null>()
const iconCache = (type: object) => {
  let cache = icons.get(type)
  if (cache === undefined) {
    const lucide = typeof type === "function" && !("props" in type) && String(type).includes("iconNode")
    icons.set(type, (cache = lucide ? new Map() : null))
  }
  return cache
}

const iconKey = (props: Props | null, scope: string) => {
  let key = scope
  for (const name in props) {
    const value = props[name]
    if (typeof value === "function") continue
    if (value !== null && typeof value === "object") return
    key += `\n${name}=${typeof value}:${value}`
  }
  return key
}

const renderIcon = (cache: Map<string, string>, vnode: VNode, parent: Parent, slotScopeId: string | undefined, render: Renderer) => {
  if (vnode.children || parent?.subTree === vnode) return
  const key = iconKey(vnode.props, `${(vnode as VNode & { scopeId?: string }).scopeId ?? ""}|${slotScopeId ?? ""}`)
  if (key === undefined) return
  const saved = cache.get(key)
  if (saved !== undefined) return [saved]
  const html = render(vnode, parent, slotScopeId).flat(Infinity)
  if (!html.every((part) => typeof part === "string")) return
  if (cache.size >= 200) cache.clear()
  cache.set(key, html.join(""))
  return [html.join("")]
}

export const renderFast = (vnode: VNode, parent: Parent, slotScopeId: string | undefined, render: Renderer): Buffer | undefined => {
  const { type, children } = vnode
  const cache = typeof type === "function" ? iconCache(type) : null
  if (cache) return renderIcon(cache, vnode, parent, slotScopeId, render)

  const draw = fast.get(type)
  if (!draw) {
    const same = repeated.get(type)
    return same && renderRepeated(same, vnode, parent, slotScopeId, render)
  }
  // 컴파일된 슬롯만 다룬다. 손으로 쓴 슬롯은 Vue가 정리한 뒤에 불러야 한다.
  if (children !== null && (typeof children !== "object" || Array.isArray(children) || !(children as Slots)._)) {
    return avatarParts.has(type) ? ["<!---->"] : undefined
  }
  const { buffer, push } = createBuffer()
  if (draw(push, vnode.props ?? {}, children as Slots | null, parent, rootScopes(vnode, parent, slotScopeId))) return buffer
  if (avatarParts.has(type)) return ["<!---->"]
}

/**
 * 컴파일된 템플릿이 부품을 그릴 때 부른다. vnode조차 만들지 않아도 되는 흔한 모양만 다룬다.
 * scoped 스타일 표시가 붙을 수 있는 자리는 vnode를 만들어야 알 수 있으므로 원래대로 그린다.
 */
export const renderDirect = (type: unknown, props: Props | null, children: unknown, parent: Parent, slotScopeId: string | undefined): Buffer | undefined => {
  if (slotScopeId || (parent?.type as { __scopeId?: string } | undefined)?.__scopeId) return
  const part = tableParts.get(type)
  if (part) {
    if (children !== null && !(children as Slots)._) return
    return renderTablePart(part, props, children as Slots | null, parent)
  }
  if (children || typeof type !== "function") return
  const cache = iconCache(type)
  const key = cache && iconKey(props, "|")
  const saved = key && cache.get(key)
  return saved ? [saved] : undefined
}
