import { describe, expect, it } from "vitest"
import {
  date,
  dateFull,
  coverImage,
  useMediumPhotos,
  getPreviewImage,
  getReadingTime,
  num,
  recoverChars,
  stripTags,
} from "../../app/composables/useUtils"

describe("content display utilities", () => {
  it("renders the same Korean date across the UTC day boundary", () => {
    const timestamp = Date.UTC(2025, 11, 31, 23, 30)
    const originalTimeZone = process.env.TZ
    try {
      for (const timeZone of ["UTC", "America/Los_Angeles"]) {
        process.env.TZ = timeZone
        expect(date(timestamp)).toBe("2026-01-01")
        expect(dateFull(timestamp)).toBe("26/01/01 08:30:00")
      }
    } finally {
      if (originalTimeZone === undefined) delete process.env.TZ
      else process.env.TZ = originalTimeZone
    }
  })

  it("formats compact counts at the existing thresholds", () => {
    expect(num(999)).toBe("999")
    expect(num(1_000)).toBe("1.0K")
    expect(num(1_000_000)).toBe("1.0M")
  })

  it("normalizes stored excerpts for display and reading-time estimates", () => {
    const content = "<p>안녕하세요 &amp; 반갑습니다</p>"

    expect(stripTags(content)).toBe("안녕하세요 &amp; 반갑습니다")
    expect(stripTags("<p>첫 문단</p><p>둘째<br>줄</p>").trim()).toBe("첫 문단 둘째 줄")
    expect(recoverChars("&lt;NUBO&gt; &amp; community")).toBe("<NUBO> & community")
    expect(recoverChars("&quot;it&#x27;s&quot; &#34;it&#39;s&#34;")).toBe("\"it's\" \"it's\"")
    expect(getReadingTime(content, 10)).toBe(2)
    expect(getReadingTime("", 10)).toBe(1)
  })

  it("offers both sizes of a cover so the browser downloads only what it needs", () => {
    expect(coverImage("/upload/thumbnails/2026/08/t6f03ef8b.webp", "20rem")).toEqual({
      srcset: "/upload/thumbnails/2026/08/t6f03ef8b.webp 512w, /upload/thumbnails/2026/08/f6f03ef8b.webp 2048w",
      sizes: "20rem",
      src: "/upload/thumbnails/2026/08/f6f03ef8b.webp",
    })
    useMediumPhotos(true)
    expect(coverImage("/upload/thumbnails/2026/08/t6f03ef8b.webp", "20rem").srcset).toBe(
      "/upload/thumbnails/2026/08/t6f03ef8b.webp 512w, /upload/thumbnails/2026/08/m6f03ef8b.webp 1024w, /upload/thumbnails/2026/08/f6f03ef8b.webp 2048w",
    )
    useMediumPhotos(false)
    expect(coverImage("https://example.com/photo.jpg", "20rem")).toEqual({ src: "https://example.com/photo.jpg" })
    expect(coverImage("", "20rem")).toEqual({ src: "" })
  })

  it("maps list thumbnails to full preview images without losing query strings", () => {
    expect(getPreviewImage("/upload/thumbnails/2026/08/t6f03ef8b.webp?v=2")).toBe(
      "/upload/thumbnails/2026/08/f6f03ef8b.webp?v=2",
    )
    expect(getPreviewImage("/upload/original/photo.webp")).toBe("/upload/original/photo.webp")
  })

  it("keeps older thumbnails whose large file has an unrelated name", () => {
    for (const path of [
      "/upload/thumbnails/2024/11/01/tMohqm_00D3UDfYePEe54u.avif",
      "/upload/thumbnails/2025/01/02/tMohqm_00D3UDfYePEe54u.webp",
    ]) {
      expect(getPreviewImage(path)).toBe(path)
    }
  })
})
