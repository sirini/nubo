import { registerEndpoint } from "@nuxt/test-utils/runtime"
import { createError } from "h3"
import { afterEach, beforeEach, describe, expect, it } from "vitest"

let asked = 0
registerEndpoint("/api/home/latest", () => {
  asked += 1
  return { success: true, result: [{ uid: asked }] }
})
registerEndpoint("/api/board/view", () => {
  throw createError({ statusCode: 500 })
})

describe("page data", () => {
  const hydrating = (value: boolean) => (useNuxtApp().isHydrating = value)
  beforeEach(() => {
    asked = 0
  })
  afterEach(() => hydrating(false))

  it("uses what the server read only while the page is taking over", async () => {
    const key = 'page:/home/latest{"bunch":3}'
    useNuxtApp().payload.data[key] = { success: true, result: [{ uid: 100 }] }
    const load = usePageData()
    hydrating(true)
    expect(await load("/home/latest", { bunch: 3 })).toEqual({ success: true, result: [{ uid: 100 }] })
    expect(asked).toBe(0)
    hydrating(false)
    expect(await load("/home/latest", { bunch: 3 })).toEqual({ success: true, result: [{ uid: 1 }] })
    expect(await load("/home/latest", { bunch: 3 })).toEqual({ success: true, result: [{ uid: 2 }] })
  })

  it("reads the same data once when two places ask together", async () => {
    const [first, second] = await Promise.all([usePageData()("/home/latest"), usePageData()("/home/latest")])
    expect(first).toEqual(second)
    expect(asked).toBe(1)
  })

  it("answers null when the data cannot be read", async () => {
    expect(await usePageData()("/board/view", { postUid: 1 })).toBeNull()
  })
})
