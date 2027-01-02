// 관리 화면에서는 문단을 한 줄로 보여 준다. 다른 태그가 든 문단은 HTML 그대로 둔다.

export const escapeHtml = (line: string) => line.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
const unescapeHtml = (line: string) =>
  line.replace(/&#34;|&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&")

export const templateFromText = (text: string) => {
  const lines = text.replace(/\s+$/, "").split(/\r?\n/)
  if (!lines.some((line) => line.trim())) return ""
  return lines
    .map((line) => (/^\s*<\/?[a-z][^>]*>/i.test(line) ? line.trim() : `<p>${escapeHtml(line.trimEnd())}</p>`))
    .join("")
}

export const templateToText = (html: string) =>
  html
    .replace(/<p>((?:(?!<)[\s\S])*)<\/p>/g, (_, line: string) => `\n${/^\s*&lt;\/?[a-z]/i.test(line) ? `<p>${line}</p>` : unescapeHtml(line)}\n`)
    .replace(/(<\/(?:h[1-6]|ul|ol|table|blockquote|pre|p)>)(?!\n)/g, "$1\n")
    .replace(/\n\n/g, "\n")
    .replace(/^\n|\n$/g, "")

/** 양식만 있고 아무것도 더 적지 않았는지 본다. 편집기가 태그를 다듬으므로 글자와 사진만 견준다. */
export const isOnlyTemplate = (content: string, template: string) => {
  if (!template) return false
  const plain = (html: string) => unescapeHtml((html.match(/<img[^>]*src="[^"]*"|[^<>]+(?=<|$)/g) ?? []).join("").replaceAll("&nbsp;", " ")).replace(/\s+/g, "")
  return plain(content) === plain(template)
}
