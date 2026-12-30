import { registerEndpoint } from "@nuxt/test-utils/runtime"
import { beforeEach, describe, expect, it } from "vitest"
import { getQuery } from "h3"
import { BOARD_VIEW_RESULT, type BoardViewResult } from "~/types/board"
import { COMMENT_RESULT, type CommentResult } from "~/types/comment"

const comment = (uid: number): CommentResult => ({ ...structuredClone(COMMENT_RESULT), uid, replyUid: uid })
let total = 0
let asked: number[] = []
registerEndpoint("/api/comment/list", (event) => {
  const { page, limit } = getQuery(event)
  asked.push(Number(page))
  const start = (Number(page) - 1) * Number(limit)
  const uids = Array.from({ length: total }, (_, index) => index + 1).slice(start, start + Number(limit))
  return { success: true, error: "", code: 0, result: { comments: uids.map(comment), totalCommentCount: total } }
})

describe("comments past the first page", () => {
  const open = async () => {
    const store = useCommentStore()
    await store.getInitComments(structuredClone(BOARD_VIEW_RESULT) as BoardViewResult)
    return store
  }
  beforeEach(() => {
    asked = []
  })

  it("loads the rest in order without repeating any", async () => {
    total = 130
    const store = await open()
    expect(store.hasMore).toBe(true)
    await store.loadMore()
    expect(store.comments).toHaveLength(100)
    await store.loadMore()
    expect(store.comments.map((item) => item.uid)).toEqual(Array.from({ length: 130 }, (_, index) => index + 1))
    expect(store.hasMore).toBe(false)
  })

  it("keeps loading until it reaches the comment a notification points at", async () => {
    total = 130
    const store = await open()
    expect(await store.find(125)).toBe(true)
    expect(await store.find(999)).toBe(false)
  })

  it("has nothing more to load for a short thread", async () => {
    total = 20
    const store = await open()
    expect(store.hasMore).toBe(false)
    expect(asked).toEqual([1])
  })
})
