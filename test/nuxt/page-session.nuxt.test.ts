import { createEvent, type H3Event } from "h3"
import { IncomingMessage, ServerResponse } from "node-mock-http"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { refreshPageSession } from "../../server/utils/proxy"
import { directFetch } from "../../server/utils/ssrFetch"

const { fetchRaw, getJson } = vi.hoisted(() => ({ fetchRaw: vi.fn(), getJson: vi.fn() }))
vi.mock("ofetch", () => ({ $fetch: { raw: fetchRaw } }))
vi.mock("../../server/utils/goapi", () => ({ getJson, postJson: vi.fn() }))

const page = (cookie: string) => {
  const request = new IncomingMessage()
  request.method = "GET"
  request.url = "/board/free"
  request.headers = { cookie }
  const response = new ServerResponse(request)
  const event = createEvent(request, response) as H3Event
  const original = vi.fn()
  const read = directFetch(event, "/api", "http://goapi.test", refreshPageSession)
  return { response, original, read: (path: string, query = {}) => read(path, { baseURL: "/api", query }, original) }
}
const NEW_COOKIES = ["nubo-auth-token=new; Path=/", "nubo-refresh-token=rotated; Path=/"]

describe("session of a rendered page", () => {
  beforeEach(() => {
    fetchRaw.mockReset()
    getJson.mockReset()
    getJson.mockImplementation((_url: string, headers: Record<string, string>) => Promise.resolve(
      headers.Authorization === "Bearer expired" || (_url.includes("/auth/load") && headers.Authorization !== "Bearer new")
        ? { status: 401, body: "{}" }
        : { status: 200, body: JSON.stringify({ success: true, result: { as: headers.Authorization ?? "guest" } }) },
    ))
    const headers = new Headers()
    for (const cookie of NEW_COOKIES) headers.append("set-cookie", cookie)
    fetchRaw.mockResolvedValue({ status: 200, _data: { success: true, result: "new" }, headers })
  })

  it.each([
    ["an expired token", "nubo-auth-token=expired; nubo-refresh-token=page-a"],
    ["only the refresh cookie", "nubo-refresh-token=page-b"],
  ])("gives the browser the new cookies once with %s", async (_name, cookie) => {
    const { read, response, original } = page(cookie)
    const results = await Promise.all([read("/auth/load"), read("/board/list", { id: "free" }), read("/home/latest")])
    for (const result of results) expect(result).toMatchObject({ success: true, result: { as: "Bearer new" } })
    expect(fetchRaw).toHaveBeenCalledTimes(1)
    expect(original).not.toHaveBeenCalled()
    expect(response.getHeader("set-cookie")).toEqual(NEW_COOKIES)
  })

  it("draws the page for a guest when the session cannot be renewed", async () => {
    fetchRaw.mockResolvedValue({ status: 200, _data: { success: false, error: "Expired token" }, headers: new Headers() })
    const { read, response } = page("nubo-refresh-token=page-c")
    await expect(read("/board/list", { id: "free" })).resolves.toMatchObject({ result: { as: "guest" } })
    expect(response.getHeader("set-cookie")).toBeUndefined()
  })

  it("does not touch the session of a page with a valid token or without one", async () => {
    for (const cookie of ["nubo-auth-token=new; nubo-refresh-token=page-d", ""]) {
      const { read } = page(cookie)
      await read("/board/list", { id: "free" })
    }
    expect(fetchRaw).not.toHaveBeenCalled()
  })
})
