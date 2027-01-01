const INLINE = new Set(["b", "code", "em", "i", "mark", "s", "span", "strike", "strong", "a"])
const TEXT_BLOCK = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6", "pre", "figcaption", "summary"])
const CONTAINER = new Set(["div", "blockquote", "li", "figure", "details"])
const LIST = new Set(["ul", "ol"])
const VOID = new Set(["br", "hr", "img"])

const TAG = /<(\/?)([a-z][a-z0-9]*)((?: [a-z-]+="[^"<>]*")*) ?(\/?)>/y
const ATTRIBUTE = / ([a-z-]+)="([^"]*)"/g
// 값에 올 수 있는 글자를 좁혀 둔다. &는 이미 바꿔 적은 &amp;만 받는다.
const URL_VALUE = /^(?:https?:\/\/[\w.-]+|\/(?!\/))(?:[\w./:%?=~+#@,!-]|&amp;)*$/
const PLAIN_VALUE = /^[^&\u00a0\r\0]*$/
const VALUES: Record<string, RegExp> = {
  href: URL_VALUE,
  src: URL_VALUE,
  alt: PLAIN_VALUE,
  class: /^[\w :./-]*$/,
  "data-align": /^\w*$/,
  "data-callout": /^\w*$/,
  "data-item-card": /^$/,
  "data-photo-row": /^\d*$/,
  height: /^[\w%.]*$/,
  width: /^[\w%.]*$/,
  style: /^(?!.*(?:url|expression))[\w :;.,#%-]*$/i,
}

const attributes = (tag: string, source: string): string | undefined => {
  let result = ""
  const seen = new Set<string>()
  for (const [, name, value] of source.matchAll(ATTRIBUTE)) {
    if (!name || value === undefined || seen.has(name)) return
    seen.add(name)
    if (tag === "a" && (name === "rel" || name === "target")) continue
    if ((name === "href" && tag !== "a") || (name === "src" && tag !== "img")) return
    if (!VALUES[name]?.test(value)) return
    result += ` ${name}="${value}"`
  }
  return tag === "a" ? `${result} target="_blank" rel="noopener noreferrer"` : result
}

const text = (source: string): string | undefined => {
  if (/[>\r\0]/.test(source)) return
  if (!source.includes("&") && !source.includes("\u00a0")) return source
  if (/&(?!(?:amp|lt|gt|nbsp|quot|#34|#39);)/.test(source)) return
  return source.replace(/&(?:quot|#34);/g, '"').replaceAll("&#39;", "'").replaceAll("\u00a0", "&nbsp;")
}

const canContain = (parent: string | undefined, tag: string, open: string[]) => {
  if (tag === "a" && open.includes("a")) return false
  if (tag === "li") return parent !== undefined && LIST.has(parent)
  if (parent === undefined || CONTAINER.has(parent)) return true
  if (LIST.has(parent)) return false
  // 문단과 글자 꾸밈 안에는 글자 꾸밈만 온다. 나머지는 브라우저가 구조를 바꿔 읽는다.
  return INLINE.has(tag) || tag === "br" || tag === "img"
}

/**
 * 편집기가 만드는 단순한 본문을 정제한다. 허용한 태그와 속성만 있고 바르게 닫힌 글이면 정제한 HTML을,
 * 하나라도 벗어나면 undefined를 돌려준다. 그때는 DOMPurify가 문서를 만들어 정제한다.
 * 결과는 DOMPurify와 같다(test/unit/sanitize.test.ts에서 비교한다).
 */
export const sanitizeSimpleHtml = (html: string): string | undefined => {
  // 태그를 열 수 없는 글은 DOMPurify도 손대지 않는다.
  if (!html.includes("<")) return html
  const open: string[] = []
  let result = ""
  let at = 0
  while (at < html.length) {
    const next = html.indexOf("<", at)
    const words = text(html.slice(at, next < 0 ? html.length : next))
    if (words === undefined) return
    if (words && open.length && LIST.has(open[open.length - 1]!) && words.trim()) return
    result += words
    if (next < 0) break
    TAG.lastIndex = next
    const match = TAG.exec(html)
    if (!match) return
    const [whole, closing, tag = "", rest = "", selfClosing] = match
    at = next + whole.length
    if (closing) {
      if (rest || selfClosing || open.pop() !== tag) return
      result += `</${tag}>`
      continue
    }
    const known = INLINE.has(tag) || TEXT_BLOCK.has(tag) || CONTAINER.has(tag) || LIST.has(tag) || VOID.has(tag)
    if (!known || (selfClosing && !VOID.has(tag)) || !canContain(open[open.length - 1], tag, open)) return
    if (tag === "pre" && html[at] === "\n") return
    const attrs = attributes(tag, rest)
    if (attrs === undefined) return
    result += `<${tag}${attrs}>`
    if (!VOID.has(tag)) open.push(tag)
  }
  return open.length ? undefined : result
}
