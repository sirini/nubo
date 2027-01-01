import { Node, mergeAttributes, type Command } from "@tiptap/vue-3"
import type { Node as DocNode, ResolvedPos } from "@tiptap/pm/model"
import { NodeSelection, TextSelection, type EditorState, type Transaction } from "@tiptap/pm/state"

// 본문 블록. 모두 보통 HTML로 저장하므로 모르는 화면에서도 글자와 그림은 읽힌다.
// 표시를 더하거나 바꾸면 GOAPI의 initSanitizePolicy와 useSanitize.ts도 함께 고친다.

/** 한 줄에 놓는 사진 수. 네 장은 두 장씩 두 줄이 보기 좋다. */
export const rowColumns = (count: number) => (count === 4 ? 2 : Math.min(Math.max(count, 1), 3))

const isPhoto = (node?: DocNode | null) => node?.type.name === "image" || node?.type.name === "figure"

/** 사진을 지울 때 함께 없앨 범위. 설명만 남거나 빈 사진 줄이 남지 않게 한다. */
const photoRange = ($pos: ResolvedPos, size: number) => {
  let from = $pos.pos
  let to = from + size
  for (let depth = $pos.depth; depth > 0; depth--) {
    const parent = $pos.node(depth)
    if (parent.type.name !== "figure" && !(parent.type.name === "photoRow" && parent.childCount === 1)) break
    from = $pos.before(depth)
    to = $pos.after(depth)
  }
  return { from, to }
}

const selectedPhoto = (state: EditorState) => {
  const { selection } = state
  return selection instanceof NodeSelection && selection.node.type.name === "image" ? selection : undefined
}

/** 사진 줄에서 사진이 빠지면 칸 수를 다시 맞추고, 한 장만 남으면 줄을 푼다. */
const tidyRows = (tr: Transaction) => {
  const rows: { pos: number; node: DocNode }[] = []
  tr.doc.descendants((node, pos) => {
    if (node.type.name !== "photoRow") return true
    rows.push({ pos, node })
    return false
  })
  for (const { pos, node } of rows.reverse()) {
    if (node.childCount === 1) tr.replaceWith(pos, pos + node.nodeSize, node.content)
  }
  return tr
}

/** 고른 사진을 설명과 함께 지운다. */
export const removePhoto: Command = ({ state, tr, dispatch }) => {
  const selection = selectedPhoto(state)
  if (!selection) return false
  if (dispatch) {
    const { from, to } = photoRange(selection.$from, selection.node.nodeSize)
    tidyRows(tr.delete(from, to)).scrollIntoView()
  }
  return true
}

/** 고른 사진에 설명 칸을 붙이거나 뗀다. 붙이면 바로 쓸 수 있게 커서를 옮긴다. */
export const toggleCaption: Command = ({ state, tr, dispatch }) => {
  const selection = selectedPhoto(state)
  if (!selection) return false
  const { $from, node } = selection
  const { figure, figcaption } = state.schema.nodes
  if (!figure || !figcaption) return false
  if (!dispatch) return true
  if ($from.parent.type === figure) {
    const from = $from.before()
    tr.replaceWith(from, $from.after(), node).setSelection(NodeSelection.create(tr.doc, from))
  } else {
    const from = $from.pos
    tr.replaceWith(from, from + node.nodeSize, figure.create(null, [node, figcaption.create()]))
    tr.setSelection(TextSelection.create(tr.doc, from + 1 + node.nodeSize + 1))
  }
  tr.scrollIntoView()
  return true
}

const photoNeighbors = (state: EditorState) => {
  const selection = selectedPhoto(state)
  if (!selection) return
  let { $from } = selection
  if ($from.parent.type.name === "figure") $from = state.doc.resolve($from.before())
  const row = $from.parent.type.name === "photoRow"
  const before = $from.nodeBefore
  const after = $from.nodeAfter && state.doc.resolve($from.pos + $from.nodeAfter.nodeSize).nodeAfter
  const joins = (node?: DocNode | null) => isPhoto(node) || node?.type.name === "photoRow"
  return { $from, row, before: joins(before) ? before : null, after: joins(after) ? after : null }
}

export const canJoinPhotos = (state: EditorState) => {
  const found = photoNeighbors(state)
  return !!found && !found.row && !!(found.before || found.after)
}
export const isInPhotoRow = (state: EditorState) => !!photoNeighbors(state)?.row

/** 위아래로 붙은 사진을 한 줄에 나란히 놓는다. 위의 사진을 먼저 붙인다. */
export const joinPhotos: Command = ({ state, tr, dispatch }) => {
  const found = photoNeighbors(state)
  const photo = found?.$from.nodeAfter
  const { photoRow } = state.schema.nodes
  if (!found || !photo || found.row || !photoRow || !(found.before || found.after)) return false
  if (dispatch) {
    const other = (found.before || found.after)!
    const pieces = (node: DocNode) => (node.type === photoRow ? node.children : [node])
    const from = found.before ? found.$from.pos - other.nodeSize : found.$from.pos
    const photos = found.before ? [...pieces(other), photo] : [photo, ...pieces(other)]
    tr.replaceWith(from, from + other.nodeSize + photo.nodeSize, photoRow.create(null, photos)).scrollIntoView()
  }
  return true
}

/** 나란한 사진을 위아래로 푼다. */
export const splitPhotos: Command = ({ state, tr, dispatch }) => {
  const found = photoNeighbors(state)
  if (!found?.row) return false
  if (dispatch) tr.replaceWith(found.$from.before(), found.$from.after(), found.$from.parent.content).scrollIntoView()
  return true
}

export const Figcaption = Node.create({
  name: "figcaption",
  content: "inline*",
  defining: true,
  isolating: true,
  parseHTML: () => [{ tag: "figcaption" }],
  renderHTML: () => ["figcaption", 0],
  addKeyboardShortcuts() {
    const inCaption = () => this.editor.state.selection.$from.parent.type.name === this.name
    return {
      // 설명을 다 쓰고 Enter를 누르면 그림 아래에서 이어 쓴다.
      Enter: () => {
        if (!inCaption()) return false
        const { $from } = this.editor.state.selection
        let depth = $from.depth - 1
        if ($from.node(depth - 1)?.type.name === "photoRow") depth--
        const after = $from.after(depth)
        return this.editor.chain().insertContentAt(after, { type: "paragraph" }).setTextSelection(after + 1).run()
      },
      Backspace: () => {
        const { $from, empty } = this.editor.state.selection
        if (!inCaption() || !empty || $from.parentOffset > 0) return false
        if ($from.parent.content.size > 0) return true
        // 빈 설명 칸에서 지우면 설명 칸만 없앤다.
        const figure = $from.before($from.depth - 1)
        return this.editor.chain().setNodeSelection(figure + 1).command(toggleCaption).run()
      },
    }
  },
})

export const Figure = Node.create({
  name: "figure",
  group: "block",
  content: "image figcaption",
  defining: true,
  isolating: true,
  draggable: true,
  parseHTML: () => [
    {
      tag: "figure",
      // 그림이 하나만 든 것만 받는다. 그 밖의 figure는 안에 든 내용을 하나씩 읽는다.
      getAttrs: (element) => (element.querySelectorAll("img").length === 1 && !element.querySelector("table, iframe, video, pre") ? null : false),
      contentElement: (element) => {
        const page = (element as HTMLElement).ownerDocument
        const figure = page.createElement("div")
        const caption = (element as HTMLElement).querySelector("figcaption")?.cloneNode(true) ?? page.createElement("figcaption")
        figure.append((element as HTMLElement).querySelector("img")!.cloneNode(true), caption)
        return figure
      },
    },
  ],
  renderHTML: ({ node }) => ["figure", node.firstChild?.attrs.align ? { "data-align": node.firstChild.attrs.align } : {}, 0],
  addKeyboardShortcuts() {
    const remove = () => this.editor.commands.command(removePhoto)
    return { Backspace: remove, Delete: remove }
  },
})

export const PhotoRow = Node.create({
  name: "photoRow",
  group: "block",
  content: "(image | figure)+",
  isolating: true,
  draggable: true,
  parseHTML: () => [{ tag: "div[data-photo-row]" }],
  renderHTML: ({ node }) => ["div", { "data-photo-row": String(rowColumns(node.childCount)) }, 0],
})

export const Summary = Node.create({
  name: "summary",
  content: "inline*",
  defining: true,
  isolating: true,
  parseHTML: () => [{ tag: "summary" }],
  renderHTML: () => ["summary", 0],
  addKeyboardShortcuts() {
    return {
      // 제목을 비우고 한 번 더 지우면 접는 글을 풀고 안의 내용만 남긴다.
      Backspace: () => {
        const { $from, empty } = this.editor.state.selection
        if ($from.parent.type.name !== this.name || !empty || $from.parentOffset > 0) return false
        if ($from.parent.content.size > 0) return true
        return this.editor.commands.command(({ tr, dispatch }) => {
          const details = $from.node($from.depth - 1)
          const from = $from.before($from.depth - 1)
          if (dispatch) {
            tr.replaceWith(from, from + details.nodeSize, details.children.slice(1))
            tr.setSelection(TextSelection.near(tr.doc.resolve(from + 1))).scrollIntoView()
          }
          return true
        })
      },
    }
  },
})

/** 누르면 펼쳐지는 글. 쓰는 동안에는 늘 펼쳐 둔다. */
export const Details = Node.create({
  name: "details",
  group: "block",
  content: "summary block+",
  defining: true,
  isolating: true,
  draggable: true,
  parseHTML: () => [
    {
      tag: "details",
      contentElement: (element) => {
        const details = element as HTMLElement
        if (details.querySelector(":scope > summary")) return details
        const copy = details.cloneNode(true) as HTMLElement
        copy.prepend(details.ownerDocument.createElement("summary"))
        return copy
      },
    },
  ],
  renderHTML: () => ["details", 0],
  addNodeView() {
    return () => {
      const dom = document.createElement("div")
      dom.className = "nubo-details"
      return { dom, contentDOM: dom }
    }
  },
})

export const CALLOUTS = ["note", "tip", "warn"] as const
export type CalloutTone = (typeof CALLOUTS)[number]
const calloutTone = (value: unknown): CalloutTone => CALLOUTS.find((tone) => tone === value) ?? "note"

export const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "block+",
  defining: true,
  draggable: true,
  addAttributes: () => ({
    tone: {
      default: "note",
      parseHTML: (element: HTMLElement) => calloutTone(element.dataset.callout),
      renderHTML: ({ tone }: { tone?: string }) => ({ "data-callout": calloutTone(tone) }),
    },
  }),
  parseHTML: () => [{ tag: "div[data-callout]" }],
  renderHTML: ({ HTMLAttributes }) => ["div", HTMLAttributes, 0],
})

/** 아이템 화면으로 가는 카드. 쓸 때의 이름과 그림을 그대로 남긴다. */
export const ItemCard = Node.create({
  name: "itemCard",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes: () => ({ href: { default: "" }, name: { default: "" }, brand: { default: "" }, image: { default: "" } }),
  parseHTML: () => [
    {
      tag: "div[data-item-card]",
      getAttrs: (element) => {
        const href = element.querySelector("a")?.getAttribute("href") ?? ""
        if (!/^\/item\/[^/]/.test(href)) return false
        const image = element.querySelector("img")?.getAttribute("src") ?? ""
        return { href, name: element.querySelector("strong")?.textContent ?? "", brand: element.querySelector("span")?.textContent ?? "", image }
      },
    },
  ],
  renderHTML: ({ HTMLAttributes: { href, name, brand, image } }) => [
    "div",
    { "data-item-card": "" },
    ["a", mergeAttributes({ href }), ...(image ? [["img", { src: image, alt: "" }]] : []), ["strong", {}, name], ...(brand ? [["span", {}, brand]] : [])],
  ],
})

export const editorBlocks = [Figure, Figcaption, PhotoRow, Details, Summary, Callout, ItemCard]
