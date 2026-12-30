import { describe, expect, it } from "vitest"
import { commentSummary } from "~/utils/commentSummary"

const labels = { sticker: "(이모티콘)", photo: "(사진)", removed: "삭제된 댓글입니다." }

describe("commentSummary", () => {
  it("keeps the text of an ordinary comment", () => {
    expect(commentSummary("<p>잘 봤습니다 &amp; 고맙습니다</p>", labels)).toBe("잘 봤습니다 & 고맙습니다")
  })

  it("names an emoticon when the comment has no text", () => {
    expect(commentSummary("", labels)).toBe("(이모티콘)")
    expect(commentSummary("<p>&nbsp;</p>", labels)).toBe("(이모티콘)")
  })

  it("does not show the marker the server keeps for a removed comment", () => {
    expect(commentSummary("(deleted)", labels)).toBe("삭제된 댓글입니다.")
  })

  it("names a photo when the comment only holds an image", () => {
    expect(commentSummary('<p><img src="/upload/a.jpg"></p>', labels)).toBe("(사진)")
  })
})
