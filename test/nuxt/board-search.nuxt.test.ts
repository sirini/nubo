import { registerEndpoint } from "@nuxt/test-utils/runtime"
import { beforeEach, describe, expect, it } from "vitest"
import { BOARD_LIST_ITEM, BOARD_LIST_RESULT, SEARCH, STATUS, type Search, type Status } from "~/types/board"

let answers: unknown[] = []
let asked = 0
registerEndpoint("/api/board/list", () => {
  asked += 1
  return answers.shift() ?? { success: false, error: "없음", code: 1, result: null }
})

const answer = (uids: number[], isSearching: boolean) => ({
  success: true,
  error: "",
  code: 0,
  result: { ...BOARD_LIST_RESULT, isSearching, posts: uids.map((uid) => ({ ...BOARD_LIST_ITEM, uid, title: `글 ${uid}` })) },
})

describe("unfinished board search", () => {
  const start = () => {
    const board = useBoardStore()
    board.option = SEARCH.CONTENT as Search
    board.keyword = "드문말"
    board.list = { ...BOARD_LIST_RESULT, isSearching: true, posts: [] }
    return board
  }
  beforeEach(() => {
    answers = []
    asked = 0
  })

  it("keeps asking until every post has been looked at", async () => {
    const board = start()
    answers = [answer([], true), answer([9], true), answer([9, 3], false), answer([1], true)]
    await board.continueSearch("free", new AbortController().signal)
    expect(board.list.posts.map((post) => post.uid)).toEqual([9, 3])
    expect(asked).toBe(3)
  })

  it("keeps what it found when the server stops answering", async () => {
    const board = start()
    answers = [answer([9], true)]
    await board.continueSearch("free", new AbortController().signal)
    expect(board.list.posts.map((post) => post.uid)).toEqual([9])
    expect(asked).toBe(2)
  })

  it("stops after leaving the page", async () => {
    const board = start()
    answers = [answer([9], true), answer([9, 3], false)]
    const leaving = new AbortController()
    const search = board.continueSearch("free", leaving.signal)
    leaving.abort()
    await search
    expect(asked).toBe(0)
    expect(board.list.posts).toEqual([])
  })

  it("does nothing for a finished list", async () => {
    const board = start()
    board.list = { ...BOARD_LIST_RESULT }
    await board.continueSearch("free", new AbortController().signal)
    expect(asked).toBe(0)
  })
})

describe("board list choices", () => {
  it("carries the category and order into every page address", async () => {
    const board = useBoardStore()
    board.keyword = ""
    const list = answer([5, 4], false)
    list.result.config = { ...list.result.config, id: "free" }
    list.result.posts[1] = { ...list.result.posts[1]!, status: STATUS.SECRET as Status, title: "A Secret Post", content: "Unauthorized access: secret post" }
    answers = [list]
    await board.getInitList("free", { category: "3", sort: "likes" })
    expect(board.setPagingUrl(2)).toBe("/board/free/page/2?category=3&sort=likes")
    expect(board.choiceUrl({ category: 0 })).toBe("/board/free/page/1?sort=likes")
    expect(board.choiceUrl({ sort: "" })).toBe("/board/free/page/1?category=3")
    expect(board.list.posts.map((post) => post.title)).toEqual(["글 5", "비밀글입니다."])
    expect(board.list.posts[1]!.content).toBe("")
  })
})
