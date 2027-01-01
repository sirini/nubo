import DOMPurify, { type ElementHook } from "isomorphic-dompurify"
import { withPhotoSizes } from "~/utils/bodyPhoto"
import { sanitizeSimpleHtml } from "~/utils/simpleHtml"

const secureLinks: ElementHook = (node) => {
  if (node.tagName === "A") {
    node.setAttribute("target", "_blank")
    node.setAttribute("rel", "noopener noreferrer")
  }
}

// 서버에서 문서를 만들어 정제하는 일은 무겁다. 같은 본문은 결과도 같으므로 최근 것을 기억한다.
const recent = new Map<string, string>()
const RECENT_COUNT = 300
const RECENT_LENGTH = 20_000

export const useSanitize = () => {
  // 허용된 HTML 태그만 걸러서 출력되도록 하기
  const sanitize = (dirty: string): string => {
    if (typeof dirty !== "string") return purify(dirty)
    const simple = sanitizeSimpleHtml(dirty)
    if (simple !== undefined) return withPhotoSizes(simple)
    if (!import.meta.server || dirty.length > RECENT_LENGTH) return withPhotoSizes(purify(dirty))

    let clean = recent.get(dirty)
    if (clean === undefined) {
      clean = withPhotoSizes(purify(dirty))
      if (recent.size >= RECENT_COUNT) recent.delete(recent.keys().next().value!)
    } else recent.delete(dirty)
    recent.set(dirty, clean)
    return clean
  }

  return { sanitize }
}

/** DOMPurify로 문서를 만들어 정제한다. */
export const purify = (dirty: string): string => {
  // DOMPurify is shared across SSR requests. Keep our hook only for this synchronous call.
  DOMPurify.addHook("afterSanitizeAttributes", secureLinks)
  try {
    return DOMPurify.sanitize(dirty, {
      ALLOWED_TAGS: [
        "a",
        "b",
        "blockquote",
        "br",
        "caption",
        "code",
        "col",
        "colgroup",
        "details",
        "div",
        "em",
        "figcaption",
        "figure",
        "h1",
        "h2",
        "h3",
        "h4",
        "h5",
        "h6",
        "hr",
        "i",
        "iframe",
        "img",
        "li",
        "mark",
        "nl",
        "ol",
        "p",
        "pre",
        "s",
        "span",
        "strike",
        "strong",
        "summary",
        "table",
        "tbody",
        "td",
        "th",
        "thead",
        "tr",
        "ul",
      ],
      ALLOWED_ATTR: [
        "allow",
        "allowfullscreen",
        "alt",
        "autoplay",
        "class",
        "colspan",
        "colwidth",
        "data-align",
        "data-callout",
        "data-item-card",
        "data-photo-row",
        "data-youtube-video",
        "disablekbcontrols",
        "enableiframeapi",
        "endtime",
        "frameborder",
        "height",
        "href",
        "ivloadpolicy",
        "loop",
        "modestbranding",
        "name",
        "origin",
        "playlist",
        "referrerpolicy",
        "rowspan",
        "src",
        "start",
        "style",
        "target",
        "width",
      ],
    })
  } finally {
    DOMPurify.removeHook("afterSanitizeAttributes", secureLinks)
  }
}
