import type { Command, Editor } from "@tiptap/vue-3"
import { Fragment, type Node as DocNode, type Schema } from "@tiptap/pm/model"
import { NodeSelection, TextSelection, type EditorState } from "@tiptap/pm/state"

// 블로그 글쓰기에서 본문의 맨 바깥 블록 하나를 옮기고, 베끼고, 바꾸고, 지우는 명령.

export const TEXT_BLOCKS = ["paragraph", "heading2", "heading3", "bulletList", "orderedList", "quote", "note", "tip", "warn", "details", "code"] as const
export type TextBlock = (typeof TEXT_BLOCKS)[number]
export const INSERT_BLOCKS = ["photo", "video", "table", "divider", "item"] as const
export type InsertBlock = (typeof INSERT_BLOCKS)[number]
export type BlockKind = TextBlock | InsertBlock

export type BlockAt = { pos: number; node: DocNode }

/** 커서가 있거나 고른 블록 */
export const currentBlock = ({ selection }: EditorState): BlockAt | null => {
  const { $from } = selection
  if ($from.depth > 0) return { pos: $from.before(1), node: $from.node(1) }
  return selection instanceof NodeSelection ? { pos: selection.from, node: selection.node } : null
}

const CONVERTIBLE = new Set(["paragraph", "heading", "bulletList", "orderedList", "blockquote", "callout", "details", "codeBlock"])
export const canTurn = (node?: DocNode | null) => !!node && CONVERTIBLE.has(node.type.name)

export const kindOf = (node: DocNode): TextBlock | null => {
  const { name } = node.type
  if (name === "heading") return node.attrs.level === 2 ? "heading2" : node.attrs.level === 3 ? "heading3" : null
  if (name === "blockquote") return "quote"
  if (name === "callout") return node.attrs.tone
  if (name === "codeBlock") return "code"
  return TEXT_BLOCKS.find((kind) => kind === name) ?? null
}

const blockIn = (state: EditorState, pos: number) => {
  const node = pos >= 0 && pos < state.doc.content.size ? state.doc.nodeAt(pos) : null
  return node && state.doc.resolve(pos).depth === 0 ? node : null
}

export const moveBlock =
  (pos: number, direction: -1 | 1): Command =>
  ({ state, tr, dispatch }) => {
    const node = blockIn(state, pos)
    if (!node) return false
    const index = state.doc.resolve(pos).index()
    const other = state.doc.maybeChild(index + direction)
    if (!other) return false
    if (dispatch) {
      const target = direction < 0 ? pos - other.nodeSize : pos + other.nodeSize
      const { anchor, head } = state.selection
      const inside = state.selection instanceof TextSelection && anchor > pos && head < pos + node.nodeSize
      tr.delete(pos, pos + node.nodeSize).insert(target, node)
      if (inside) tr.setSelection(TextSelection.create(tr.doc, anchor - pos + target, head - pos + target))
      else if (NodeSelection.isSelectable(node)) tr.setSelection(NodeSelection.create(tr.doc, target))
      tr.scrollIntoView()
    }
    return true
  }

export const copyBlock =
  (pos: number): Command =>
  ({ state, tr, dispatch }) => {
    const node = blockIn(state, pos)
    if (!node) return false
    if (dispatch) tr.insert(pos + node.nodeSize, node).scrollIntoView()
    return true
  }

export const removeBlock =
  (pos: number): Command =>
  ({ state, tr, dispatch }) => {
    const node = blockIn(state, pos)
    if (!node) return false
    if (dispatch) {
      if (state.doc.childCount > 1) tr.delete(pos, pos + node.nodeSize)
      else tr.replaceWith(pos, pos + node.nodeSize, state.schema.nodes.paragraph!.create())
      tr.setSelection(TextSelection.near(tr.doc.resolve(Math.min(pos + 1, tr.doc.content.size)))).scrollIntoView()
    }
    return true
  }

/** 블록을 풀어 안에 든 문단과 그림들로 나눈다. */
const pieces = (node: DocNode, schema: Schema): DocNode[] => {
  const paragraph = schema.nodes.paragraph!
  switch (node.type.name) {
    case "paragraph":
      return [node]
    case "heading":
    case "summary":
      return [paragraph.create(null, node.content)]
    case "codeBlock":
      return node.textContent.split("\n").map((line) => paragraph.create(null, line ? schema.text(line) : null))
    case "bulletList":
    case "orderedList":
    case "listItem":
    case "blockquote":
    case "callout":
    case "details":
      return node.children.flatMap((child) => pieces(child, schema))
    default:
      return [node]
  }
}

const build = (kind: TextBlock, parts: DocNode[], schema: Schema): DocNode[] => {
  const nodes = schema.nodes
  const isText = (node: DocNode) => node.type === nodes.paragraph
  switch (kind) {
    case "paragraph":
      return parts
    case "heading2":
    case "heading3":
      return parts.map((part) => (isText(part) ? nodes.heading!.create({ level: Number(kind.at(-1)) }, part.content) : part))
    case "bulletList":
    case "orderedList":
      // 목록의 한 칸은 글로 시작해야 하므로 그림 같은 것은 앞 칸에 붙인다.
      return [
        nodes[kind]!.create(
          null,
          parts
            .reduce<DocNode[][]>((rows, part) => {
              if (isText(part) || !rows.length) rows.push(isText(part) ? [part] : [nodes.paragraph!.create(), part])
              else rows.at(-1)!.push(part)
              return rows
            }, [])
            .map((row) => nodes.listItem!.create(null, row)),
        ),
      ]
    case "quote":
      return [nodes.blockquote!.create(null, parts)]
    case "note":
    case "tip":
    case "warn":
      return [nodes.callout!.create({ tone: kind }, parts)]
    case "details": {
      const [first, ...rest] = parts
      const titled = first && isText(first)
      const body = titled ? rest : parts
      return [nodes.details!.create(null, [nodes.summary!.create(null, titled ? first.content : null), ...(body.length ? body : [nodes.paragraph!.create()])])]
    }
    case "code": {
      const text = parts.filter(isText).map((part) => part.textBetween(0, part.content.size, "", "\n")).join("\n")
      return [nodes.codeBlock!.create(null, text ? schema.text(text) : null), ...parts.filter((part) => !isText(part))]
    }
  }
}

/** 글이 든 블록을 다른 모양으로 바꾼다. 안의 글과 그림은 모두 남긴다. */
export const turnBlock =
  (pos: number, kind: TextBlock): Command =>
  ({ state, tr, dispatch }) => {
    const node = blockIn(state, pos)
    if (!canTurn(node)) return false
    if (kindOf(node!) === kind) return true
    const next = Fragment.from(build(kind, pieces(node!, state.schema), state.schema))
    try {
      next.forEach((child) => child.check())
    } catch {
      return false
    }
    if (dispatch) {
      const { $head, empty } = state.selection
      const atEnd = !empty || $head.parentOffset === $head.parent.content.size
      tr.replaceWith(pos, pos + node!.nodeSize, next)
      // 접는 글은 제목부터, 나머지는 쓰던 끝에서 이어 쓴다.
      const end = kind === "details" || !atEnd ? pos + 1 : pos + next.size - 1
      tr.setSelection(TextSelection.near(tr.doc.resolve(end), atEnd && kind !== "details" ? -1 : 1)).scrollIntoView()
    }
    return true
  }

/** 블록을 넣을 빈 문단으로 커서를 옮긴다. 쓰던 블록이 비어 있지 않으면 그 아래에 새로 만든다. */
export const readyBlock =
  (pos: number): Command =>
  ({ state, tr, dispatch }) => {
    const node = blockIn(state, pos)
    if (!node) return false
    const isEmpty = node.type.name === "paragraph" && node.content.size === 0
    if (dispatch) {
      const at = isEmpty ? pos : pos + node.nodeSize
      if (!isEmpty) tr.insert(at, state.schema.nodes.paragraph!.create())
      tr.setSelection(TextSelection.create(tr.doc, at + 1)).scrollIntoView()
    }
    return true
  }

/** 줄 맨 앞의 빗금과 그 뒤에 친 글자. 블록 메뉴를 열지 정한다. */
export const slashAt = ({ selection }: EditorState): { from: number; to: number; query: string } | null => {
  if (!(selection instanceof TextSelection) || !selection.empty) return null
  const { $from } = selection
  if ($from.depth !== 1 || $from.parent.type.name !== "paragraph" || $from.parentOffset < $from.parent.content.size) return null
  const found = /^\/([^\s/]{0,20})$/.exec($from.parent.textContent)
  return found ? { from: $from.start(), to: $from.pos, query: found[1]! } : null
}

/** 빈 문단 자리에 표나 구분선을 넣고 그 뒤에서 이어 쓴다. */
export const insertAtBlock = (editor: Editor, kind: "table" | "divider") =>
  kind === "table"
    ? editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
    : editor.chain().focus().setHorizontalRule().run()
