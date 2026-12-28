import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"
import { createServer, type Server } from "node:http"
import type { AddressInfo } from "node:net"
import type { H3Event } from "h3"
import { ChangeTracker, markContentChanged } from "../../server/utils/contentVersion"
import { directFetch, plainQuery } from "../../server/utils/ssrFetch"
import { AUTH_KEY } from "../../app/types/common"

describe("변경 기록에 따른 화면 번호", () => {
  const start = () => {
    const tracker = new ChangeTracker()
    tracker.apply({ boot: "a", seq: 10, reset: true })
    return tracker
  }
  const routes = ["/", "/board/free", "/board/free/page/2", "/board/free/7", "/board/free/8", "/board/photo", "/board/photo/9", "/item/x", "/board/free/search/title/a/1"]
  const changed = (tracker: ChangeTracker, change: Parameters<ChangeTracker["apply"]>[0]) => {
    const before = routes.map((route) => tracker.versionOf(route))
    tracker.apply(change)
    return routes.filter((route, index) => tracker.versionOf(route) !== before[index])
  }

  it("글이 바뀌면 그 글, 그 게시판의 목록, 여러 게시판을 모은 화면만 새로 그린다", () => {
    expect(changed(start(), { boot: "a", seq: 11, changes: [{ seq: 11, board: "Free", post: 7 }] })).toEqual([
      "/", "/board/free", "/board/free/page/2", "/board/free/7", "/item/x", "/board/free/search/title/a/1",
    ])
  })

  it("범위를 모르는 변경, 기록 유실, GOAPI 재시작은 모두 새로 그린다", () => {
    expect(changed(start(), { boot: "a", seq: 11, changes: [{ seq: 11 }] })).toEqual(routes)
    expect(changed(start(), { boot: "a", seq: 900, reset: true })).toEqual(routes)
    expect(changed(start(), { boot: "b", seq: 10 })).toEqual(routes)
    expect(changed(start(), { boot: "a", seq: 10 })).toEqual([])
  })

  it("글 변경은 사이트 설정 번호를 바꾸지 않는다", () => {
    const tracker = start()
    const before = tracker.settingsVersion
    tracker.apply({ boot: "a", seq: 11, changes: [{ seq: 11, board: "free", post: 7 }] })
    expect(tracker.settingsVersion).toBe(before)
    tracker.apply({ boot: "a", seq: 12, changes: [{ seq: 12 }] })
    expect(tracker.settingsVersion).not.toBe(before)
  })

  it("한글 게시판 주소와 잘못된 주소도 다룬다", () => {
    const tracker = start()
    tracker.apply({ boot: "a", seq: 11, changes: [{ seq: 11, board: "자유", post: 1 }] })
    expect(tracker.versionOf(`/board/${encodeURIComponent("자유")}`)).toBe("a-11")
    expect(tracker.versionOf("/board/%E0%A4%A")).toBe("a-10")
  })
})

describe("화면을 그릴 때의 직접 조회", () => {
  let server: Server, base = "", seen: { url: string; auth?: string }[] = [], seq = 1, status = 200
  const fetcher = (cookie = "") => {
    const event = { node: { req: { headers: { cookie }, socket: {} } }, headers: new Headers({ cookie }), context: {} } as unknown as H3Event
    return (request: string, options: Record<string, unknown>) => directFetch(event, "/api", base, async () => undefined)(request, options, async () => "원래 경로")
  }

  beforeAll(async () => {
    server = createServer((req, res) => {
      if (req.url?.startsWith("/goapi/home/content-version")) return res.end(JSON.stringify({ boot: "x", seq, reset: true }))
      seen.push({ url: req.url || "", auth: req.headers.authorization })
      res.statusCode = status
      if (req.url?.includes("/auth/load")) return res.end(JSON.stringify({ success: true, result: { uid: 2, notifications: [{ uid: 9 }] } }))
      const withComments = req.url?.includes("comments=20")
      res.end(JSON.stringify({ success: true, result: withComments ? { post: 3, comments: { boardUid: 1, comments: ["첫 댓글"] } } : [{ name: "메뉴" }] }))
    })
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/goapi`
  })
  afterAll(() => { server.closeAllConnections(); server.close() })
  beforeEach(() => { seen = []; status = 200 })

  it("공용 자료는 한 번만 읽고, 방문자끼리 같은 객체를 나눠 쓰지 않는다", async () => {
    const first = (await fetcher()("/home/sidebar/links", { baseURL: "/api" })) as { result: { name: string }[] }
    first.result[0]!.name = "바뀜"
    const second = await fetcher(`${AUTH_KEY}=secret`)("/home/sidebar/links", { baseURL: "/api" })
    expect(second).toEqual({ success: true, result: [{ name: "메뉴" }] })
    expect(seen).toHaveLength(1)
    seq++
    markContentChanged()
    await fetcher()("/home/sidebar/links", { baseURL: "/api" })
    expect(seen).toHaveLength(2)
    expect(seen.every((request) => !request.auth)).toBe(true)
  })

  it("개인 자료는 저장하지 않고 각자의 로그인 정보로 읽는다", async () => {
    const options = { baseURL: "/api", query: { id: "free", postUid: 3, needUpdateHit: false, extra: undefined } }
    await fetcher(`${AUTH_KEY}=one`)("/board/view", options)
    await fetcher()("/board/view", options)
    expect(seen.map((request) => request.auth)).toEqual(["Bearer one", undefined])
    expect(seen[0]!.url).toBe("/goapi/board/view?id=free&postUid=3&needUpdateHit=0&comments=20")
  })

  it("글과 함께 받은 첫 댓글은 같은 화면의 같은 글에만 한 번 쓴다", async () => {
    const read = fetcher()
    const list = (query: Record<string, unknown>) => read("/comment/list", { baseURL: "/api", query: { boardUid: 1, postUid: 3, userUid: 0, page: 1, limit: 20, ...query } })
    expect(await read("/board/view", { baseURL: "/api", query: { id: "free", postUid: 3 } })).toEqual({ success: true, result: { post: 3 } })
    await list({ postUid: 4 })
    await list({ page: 2 })
    expect(seen).toHaveLength(3)
    expect(await list({})).toEqual({ success: true, error: "", code: 0, result: { boardUid: 1, comments: ["첫 댓글"] } })
    expect(seen).toHaveLength(3)
    await list({})
    expect(seen).toHaveLength(4)
  })

  it("내 정보와 함께 받은 알림은 화면 자료에 섞이지 않고 알림 조회에만 쓴다", async () => {
    const read = fetcher(`${AUTH_KEY}=one`)
    expect(await read("/auth/load", { baseURL: "/api" })).toEqual({ success: true, result: { uid: 2 } })
    expect(await read("/home/noti/load", { baseURL: "/api", query: { limit: 10 } })).toMatchObject({ success: true, result: [{ uid: 9 }] })
    expect(seen.map(({ url }) => url)).toEqual(["/goapi/auth/load?notifications=10"])
  })

  it("오류, 조회 수, 쓰기, 모르는 주소는 원래 경로에 맡긴다", async () => {
    expect(await fetcher()("/board/view", { baseURL: "/api", query: { needUpdateHit: true } })).toBe("원래 경로")
    expect(await fetcher()("/board/list", { baseURL: "/api", method: "POST" })).toBe("원래 경로")
    expect(await fetcher()("/admin/users", { baseURL: "/api" })).toBe("원래 경로")
    expect(await fetcher()("/board/list", { baseURL: "https://other.example" })).toBe("원래 경로")
    expect(await fetcher()("/board/list", { baseURL: "/api", query: { ids: [1] } })).toBe("원래 경로")
    status = 401
    expect(await fetcher(`${AUTH_KEY}=old`)("/board/list", { baseURL: "/api", query: { id: "free" } })).toBe("원래 경로")
    expect(plainQuery({ a: { value: 3 }, b: true })?.toString()).toBe("a=3&b=true")
  })
})
