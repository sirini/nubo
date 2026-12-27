import { registerEndpoint } from "@nuxt/test-utils/runtime"
import { getQuery } from "h3"
import { beforeEach, describe, expect, it } from "vitest"
import { SEARCH, type Search } from "~/types/board"

let answers: unknown[] = []
let asked: string[] = []
registerEndpoint("/api/home/latest", (event) => {
  asked.push(String(getQuery(event).sinceUid))
  return answers.shift()
})
const answer = (uids: number[], searching = false) => ({ success: true, error: "", code: 0, result: uids.map((uid) => ({ uid })), searching })

describe("site-wide search", () => {
  beforeEach(() => {
    answers = []
    asked = []
    const home = useHomeStore()
    home.reset()
    home.option = SEARCH.CONTENT as Search
    home.keyword = "드문말"
  })

  it("shows older posts as they are found", async () => {
    const home = useHomeStore()
    answers = [answer([], true), answer([9], true), answer([9, 3])]
    await home.getInitLatestPosts({ reset: true })
    expect(home.isSearching).toBe(true)
    await home.continueSearch(new AbortController().signal)
    expect(home.posts.map((post) => post.uid)).toEqual([9, 3])
    expect(asked).toEqual(["0", "0", "0"])
  })

  it("loads posts older than the last one until there are no more", async () => {
    const home = useHomeStore()
    home.keyword = "다른말"
    answers = [answer([9, 8]), answer([7], true), answer([7, 2]), answer([])]
    await home.getInitLatestPosts({ reset: true })
    await home.loadMore()
    expect(home.posts.map((post) => post.uid)).toEqual([9, 8, 7, 2])
    expect(home.isLastPost).toBe(false)
    await home.loadMore()
    expect(home.isLastPost).toBe(true)
    expect(asked).toEqual(["0", "8", "8", "2"])
  })
})
