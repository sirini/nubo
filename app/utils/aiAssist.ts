import type { AiOutlineSection } from "~/types/ai"

export const escapeAiHtml = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")

export const buildOutlineHtml = (sections: AiOutlineSection[]): string => {
  return sections
    .filter((section) => section.heading.trim().length > 0)
    .map((section) => {
      const heading = escapeAiHtml(section.heading.trim())
      const hint = escapeAiHtml(section.hint.trim())
      return hint ? `<h2>${heading}</h2><p>${hint}</p>` : `<h2>${heading}</h2><p></p>`
    })
    .join("")
}

/**
 * HTML 태그 속성을 건드리지 않고 텍스트 노드 영역에서만 첫 번째 일치 구절을 안전하게 치환한다.
 */
export const replaceFirstPhraseInHtml = (
  html: string,
  original: string,
  suggestion: string,
): { html: string; replaced: boolean } => {
  const needle = original.trim()
  if (!needle) return { html, replaced: false }
  const escapedSuggestion = escapeAiHtml(suggestion)
  const parts = html.split(/(<[^>]+>)/g)
  let replaced = false
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i] ?? ""
    if (part.startsWith("<") && part.endsWith(">")) continue
    const idx = part.indexOf(needle)
    if (idx >= 0) {
      parts[i] = part.slice(0, idx) + escapedSuggestion + part.slice(idx + needle.length)
      replaced = true
      break
    }
  }
  return { html: parts.join(""), replaced }
}

export const mergeSuggestedTag = (existing: string[], suggestion: string): string[] => {
  const cleaned = suggestion.replace(/^#+/, "").trim()
  if (!cleaned) return existing
  const exists = existing.some((item) => item.trim().toLowerCase() === cleaned.toLowerCase())
  if (exists) return existing
  return [...existing, cleaned]
}
