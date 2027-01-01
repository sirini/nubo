import { parseCookies, type H3Event } from "h3"
import { markRaw } from "vue"
import { AUTH_KEY, CODE, REFRESH_KEY } from "~/types/common"
import { contentChanges } from "./contentVersion"
import { getJson } from "./goapi"
import { trustedRequestPeer } from "./requestPeer"

// 화면을 그리는 동안 같은 서버의 /api를 부르면 라우터를 한 번 더 거치고 JSON을 여러 번 풀었다 싸게 된다.
// 아래 조회는 GOAPI에 그대로 전달하기만 하므로 바로 읽는다. 여기 없는 요청은 원래 경로로 보낸다.
const DIRECT = /^\/(?:board\/list|comment\/list|home\/latest(?:\/[\w-]+)?|home\/feed|suggestion\/list|auth\/load|home\/noti\/load)$/
// 방문자와 관계없이 같은 자료. 설정이 바뀔 때까지 다시 쓴다.
const SHARED = new Set(["/skin/settings", "/home/sidebar/links", "/item/kinds"])
const SHARED_LIFETIME = 30_000

type Options = { baseURL?: string; method?: string; query?: Record<string, unknown>; params?: unknown; body?: unknown; onRequest?: unknown; onResponse?: unknown }
/** 화면 요청의 로그인을 갱신하고 새 접근 토큰을 준다(proxy.ts의 refreshPageSession). */
type RenewSession = (event: H3Event) => Promise<string | undefined>
type Fetcher = (request: unknown, options?: Options) => Promise<unknown>

const shared = new Map<string, { version: string; created: number; body: string }>()

/** ofetch와 같은 방식으로 값을 적는다. 배열이나 객체처럼 애매한 값이 있으면 undefined. */
export const plainQuery = (query: Record<string, unknown> = {}) => {
  const search = new URLSearchParams()
  for (const [name, raw] of Object.entries(query)) {
    const value: unknown = raw && typeof raw === "object" && "value" in raw ? raw.value : raw
    if (value === undefined) continue
    if (typeof value !== "string" && typeof value !== "number" && typeof value !== "boolean") return
    search.append(name, String(value))
  }
  return search
}

const loadShared = async (path: string, apiBase: string) => {
  const version = (await contentChanges(apiBase))?.settingsVersion
  const found = shared.get(path)
  if (version && found?.version === version && Date.now() - found.created < SHARED_LIFETIME) return JSON.parse(found.body)
  const { status, body } = await getJson(apiBase + path, {})
  if (status !== 200) return
  const data = JSON.parse(body)
  if (version && data?.success) shared.set(path, { version, created: Date.now(), body })
  return data
}

// 화면 하나가 곧이어 읽을 자료는 앞의 요청에 얹어 함께 받아 두었다가, 정확히 같은 조회가 오면 한 번 돌려준다.
// 글 보기 다음의 첫 댓글들(댓글 스토어의 limit), 내 정보 다음의 알림(레이아웃의 알림 개수). 개수가 다르면 따로 읽을 뿐이다.
const FIRST_COMMENTS = "20"
const FIRST_NOTIFICATIONS = "10"
type Ahead = Map<string, unknown>

const aheadKey = (path: string, query: URLSearchParams) =>
  path === "/comment/list"
    ? `comments ${["boardUid", "postUid", "page", "limit"].map((name) => query.get(name)).join(" ")}`
    : path === "/home/noti/load" ? `notifications ${query.get("limit")}` : ""

const takeAhead = (event: H3Event, key: string) => {
  const ahead = event.context.ssrAhead as Ahead | undefined
  if (!key || !ahead?.has(key)) return
  const result = ahead.get(key)
  ahead.delete(key)
  return { success: true, error: "", code: 0, result }
}

const keepAhead = (event: H3Event, key: string, result: unknown) => {
  const ahead = (event.context.ssrAhead ??= new Map()) as Ahead
  ahead.set(key, result)
}

// 서버는 화면을 한 번만 그리므로 조회 결과의 값 하나하나를 반응형으로 감쌀 필요가 없다. 브라우저에는 이 표시가 가지 않는다.
const plain = <T>(value: T): T => {
  if (value === null || typeof value !== "object") return value
  markRaw(value)
  for (const item of Object.values(value)) if (item !== null && typeof item === "object") plain(item)
  return value
}

/** 바로 읽을 수 없는 요청이면 undefined를 돌려준다. */
const direct = async (event: H3Event, path: string, options: Options, apiBase: string, renewSession: RenewSession): Promise<unknown> => {
  const cookies = parseCookies(event)
  if (path === "/auth/load" && cookies[AUTH_KEY] === undefined && cookies[REFRESH_KEY] === undefined) {
    return { success: false, error: "Session Expired", code: CODE.EXPIRED, result: null }
  }
  if (SHARED.has(path) && !Object.keys(options.query ?? {}).length) return loadShared(path, apiBase)

  const query = plainQuery(options.query)
  if (!query) return
  if (path === "/board/view") {
    // 조회 수를 올리는 요청은 브라우저가 따로 보낸다.
    if (query.get("needUpdateHit") === "true") return
    query.set("needUpdateHit", "0")
    query.set("comments", FIRST_COMMENTS)
  } else if (!DIRECT.test(path)) {
    return
  }
  if (path === "/auth/load") query.set("notifications", FIRST_NOTIFICATIONS)
  const saved = takeAhead(event, aheadKey(path, query))
  if (saved) return saved
  const peer = trustedRequestPeer(event)
  const read = (token?: string) => getJson(`${apiBase}${path}?${query}`, {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(peer ? { "X-Real-IP": peer } : {}),
  })
  // 접근 토큰 쿠키는 기한이 지나면 브라우저가 버린다. 갱신한 토큰은 이 화면의 나머지 조회도 함께 쓴다.
  const current = event.context.pageSession || !cookies[AUTH_KEY] ? await renewSession(event) : undefined
  let { status, body } = await read(current ?? cookies[AUTH_KEY])
  if (status === 401 && !current) {
    const renewed = await renewSession(event)
    if (renewed) ({ status, body } = await read(renewed))
  }
  // 로그인 갱신과 오류 처리는 원래 경로가 맡는다.
  if (status !== 200) return
  const data = JSON.parse(body)
  if (path === "/board/view" && data.result?.comments) {
    const { comments, ...result } = data.result
    keepAhead(event, `comments ${comments.boardUid} ${query.get("postUid")} 1 ${FIRST_COMMENTS}`, comments)
    data.result = result
  }
  if (path === "/auth/load" && data.result?.notifications) {
    const { notifications, ...result } = data.result
    keepAhead(event, `notifications ${FIRST_NOTIFICATIONS}`, notifications)
    data.result = result
  }
  return data
}

export const directFetch = (event: H3Event, localBase: string, apiBase: string, renewSession: RenewSession) =>
  async (request: unknown, options: Options = {}, original: Fetcher): Promise<unknown> => {
    const simple =
      typeof request === "string" && options.baseURL === localBase && !options.params && !options.body &&
      !options.onRequest && !options.onResponse && (options.method ?? "GET").toUpperCase() === "GET"
    if (simple) {
      const data = await direct(event, request, options, apiBase, renewSession).catch(() => undefined)
      if (data !== undefined) return plain(data)
    }
    return original(request, options)
  }
