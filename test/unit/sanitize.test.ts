import DOMPurify from "isomorphic-dompurify"
import { describe, expect, it, vi } from "vitest"
import { purify, useSanitize } from "../../app/composables/useSanitize"
import { sanitizeSimpleHtml } from "../../app/utils/simpleHtml"

describe("SSR HTML sanitization", () => {
  it("does not retain hooks across callers and preserves safe links", () => {
    const existingHook = vi.fn()
    DOMPurify.addHook("afterSanitizeAttributes", existingHook)
    try {
      for (let i = 0; i < 100; i++) {
        const clean = useSanitize().sanitize('<a href="https://example.com" onclick="alert(1)">link</a><script>alert(1)</script>')
        expect(clean).toContain('target="_blank"')
        expect(clean).toContain('rel="noopener noreferrer"')
        expect(clean).not.toMatch(/onclick|<script/)
      }
      existingHook.mockClear()
      const independent = DOMPurify.sanitize('<a href="https://example.com">link</a>')
      expect(independent).not.toContain("target=")
      expect(existingHook).toHaveBeenCalled()
      expect(DOMPurify.removeHook("afterSanitizeAttributes")).toBe(existingHook)
      expect(DOMPurify.removeHook("afterSanitizeAttributes")).toBeUndefined()
    } finally {
      DOMPurify.removeHook("afterSanitizeAttributes", existingHook)
    }
  })

  it("releases its hook even when sanitization throws", () => {
    const invalid = { toString: () => { throw new Error("sanitizer failure") } }
    expect(() => useSanitize().sanitize(invalid as unknown as string)).toThrow("sanitizer failure")
    expect(DOMPurify.removeHook("afterSanitizeAttributes")).toBeUndefined()
  })

  it("preserves paragraph alignment while removing unsafe attributes", () => {
    const clean = useSanitize().sanitize(
      '<p style="text-align: center;" onclick="alert(1)">Centered</p>',
    )
    expect(clean).toContain('style="text-align: center;"')
    expect(clean).not.toContain("onclick")
  })
})

describe("simple HTML shortcut", () => {
  it.each([
    "", "a > b", "&copy; &lt a\u00a0b", "글자만 있는 댓글입니다.\n두 번째 줄", "<p>문단</p><p></p><p>둘째<br>줄</p>", "<p>&lt;script&gt; &amp;&nbsp;a &#34;b&#34; &#39;c&#39; &quot;d&quot;</p>",
    "<h2>제목</h2><ul><li><p>하나</p><ol><li>둘</li></ol></li></ul><blockquote><p><strong><em>굵게</em></strong></p></blockquote><hr>",
    '<p style="text-align: center;">가운데</p><pre><code class="language-ts">const a = 1\n</code></pre>',
    '<p><img src="/upload/attachments/2026/a_b-1.webp" alt="사진 설명" width="640"/> <a href="https://example.com/a?b=1&amp;c=2#d">링크</a></p>',
    '<p><a href="/board/free/1" target="_self" rel="nofollow">안쪽 링크</a></p>',
  ])("gives the same result as DOMPurify: %s", (html) => {
    expect(sanitizeSimpleHtml(html)).toBe(purify(html))
  })

  it.each([
    "<script>alert(1)</script>", "<p onclick=\"alert(1)\">a</p>", '<a href="javascript:alert(1)">a</a>', '<a href="//evil.example">a</a>',
    '<img src="data:image/svg+xml,a">', '<img src="x" onerror="alert(1)">', "<p>닫지 않은 문단", "</div>", "<p><ul><li>a</li></ul></p>", "<li>a</li>",
    '<a href="/a"><a href="/b">a</a></a>', "<!-- a --><p>b</p>", "<P>a</P>", "a < b", "<p>a > b</p>", "<p>&copy; a</p>", "<p>&lt</p>", '<p style="background: url(/a)">a</p>',
    "<svg><style><img src=x onerror=alert(1)></style></svg>", "<iframe src=\"https://www.youtube.com/embed/a\"></iframe>", "<p\n>a</p>", '<p class=a>b</p>',
    '<p class="a" class="b">c</p>', "<table><tr><td>a</td></tr></table>", "<ul>글자</ul>", "<pre>\n가</pre>",
  ])("leaves anything else to DOMPurify: %s", (html) => {
    expect(sanitizeSimpleHtml(html)).toBeUndefined()
  })

  it("never differs from DOMPurify on generated markup", () => {
    let seed = 20261227
    const random = (size: number) => (seed = (seed * 48271) % 2147483647) % size
    const tags = ["p", "b", "a", "ul", "ol", "li", "div", "span", "pre", "code", "h2", "blockquote", "script", "svg", "style", "table", "td", "iframe", "math", "template"]
    const attrs = [
      "", "", "", ' class="a b"', ' href="/a"', ' href="https://a.com/?a=1&amp;b"', ' href="javascript:alert(1)"', ' src="/a.png"', ' onclick="x"', ' style="color: red"',
      ' style="width:expression(1)"', ' alt="&quot;"', " alt='a'", ' target="_top"', ' rel="x"', ' id="a"', ' name="body"', ' class="a', " x=1",
    ]
    const words = ["글자", " ", "\n", "&amp;", "&lt;img&gt;", "&#39;", "&nbsp;", "\u00a0", "&", "&#x3C;", "<", ">", "<!--", "-->", "]]>", '"', "\0", "\r"]
    let simple = 0
    for (let i = 0; i < 6000; i++) {
      const open: string[] = []
      let html = ""
      for (let j = random(9) + 1; j > 0; j--) {
        const kind = random(10)
        if (kind < 4) {
          const tag = tags[random(random(3) ? 12 : tags.length)]!
          html += `<${tag}${attrs[random(random(3) ? 6 : attrs.length)]}>`
          open.push(tag)
        } else if (kind < 6) html += words[random(random(4) ? 8 : words.length)]
        else if (kind < 7) html += ["<br>", "<hr>", '<img src="/a.png" alt="a">', '<img src="/a.png" onerror="x">'][random(4)]
        else if (open.length) html += `</${random(20) ? open.pop() : tags[random(tags.length)]}>`
      }
      while (open.length && random(25)) html += `</${open.pop()}>`
      const result = sanitizeSimpleHtml(html)
      if (result === undefined) continue
      simple++
      expect({ html, result }).toEqual({ html, result: purify(html) })
    }
    expect(simple).toBeGreaterThan(500)
  })
})
