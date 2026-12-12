import DOMPurify, { type ElementHook } from "isomorphic-dompurify"

const secureLinks: ElementHook = (node) => {
  if (node.tagName === "A") {
    node.setAttribute("target", "_blank")
    node.setAttribute("rel", "noopener noreferrer")
  }
}

export const useSanitize = () => {
  // 허용된 HTML 태그만 걸러서 출력되도록 하기
  const sanitize = (dirty: string): string => {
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
          "div",
          "em",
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
          "data-align",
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
  return { sanitize }
}
