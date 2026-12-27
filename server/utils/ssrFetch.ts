import { parseCookies, type H3Event } from "h3"
import { AUTH_KEY, CODE, REFRESH_KEY } from "~/types/common"
import { contentChanges } from "./contentVersion"
import { getJson } from "./goapi"
import { trustedRequestPeer } from "./requestPeer"

// 화면을 그리는 동안 같은 서버의 /api를 부르면 라우터를 한 번 더 거치고 JSON을 여러 번 풀었다 싸게 된다.
// 아래 조회는 GOAPI에 그대로 전달하기만 하므로 바로 읽는다. 여기 없는 요청은 원래 경로로 보낸다.
const DIRECT = /^\/(?:board\/list|comment\/list|home\/latest(?:\/[\w-]+)?|auth\/load|home\/noti\/load)$/
// 방문자와 관계없이 같은 자료. 설정이 바뀔 때까지 다시 쓴다.
const SHARED = new Set(["/skin/settings", "/home/sidebar/links", "/item/kinds"])
const SHARED_LIFETIME = 30_000

type Options = { baseURL?: string; method?: string; query?: Record<string, unknown>; params?: unknown; body?: unknown; onRequest?: unknown; onResponse?: unknown }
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

// 글 보기 화면은 글을 읽은 직후 첫 댓글들을 읽는다. 글과 함께 받아 두었다가 돌려준다. 댓글 스토어의 limit와 같아야 한다.
const FIRST_COMMENTS = 20
type FirstComments = { boardUid: number; comments: unknown[] }

const takeFirstComments = (event: H3Event, query: URLSearchParams) => {
  const saved = event.context.firstComments as { postUid: string; result: FirstComments } | undefined
  if (saved?.postUid !== query.get("postUid") || String(saved?.result.boardUid) !== query.get("boardUid")) return
  if (query.get("page") !== "1" || query.get("limit") !== String(FIRST_COMMENTS)) return
  event.context.firstComments = undefined
  return { success: true, error: "", code: 0, result: saved.result }
}

/** 바로 읽을 수 없는 요청이면 undefined를 돌려준다. */
const direct = async (event: H3Event, path: string, options: Options, apiBase: string): Promise<unknown> => {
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
    query.set("comments", String(FIRST_COMMENTS))
  } else if (!DIRECT.test(path)) {
    return
  }
  if (path === "/comment/list") {
    const saved = takeFirstComments(event, query)
    if (saved) return saved
  }
  const token = cookies[AUTH_KEY]
  const peer = trustedRequestPeer(event)
  const { status, body } = await getJson(`${apiBase}${path}?${query}`, {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(peer ? { "X-Real-IP": peer } : {}),
  })
  // 로그인 갱신과 오류 처리는 원래 경로가 맡는다.
  if (status !== 200) return
  const data = JSON.parse(body)
  if (path === "/board/view" && data.result?.comments) {
    const { comments, ...result } = data.result
    event.context.firstComments = { postUid: query.get("postUid"), result: comments }
    data.result = result
  }
  return data
}

export const directFetch = (event: H3Event, localBase: string, apiBase: string) =>
  async (request: unknown, options: Options = {}, original: Fetcher): Promise<unknown> => {
    const simple =
      typeof request === "string" && options.baseURL === localBase && !options.params && !options.body &&
      !options.onRequest && !options.onResponse && (options.method ?? "GET").toUpperCase() === "GET"
    if (simple) {
      const data = await direct(event, request, options, apiBase).catch(() => undefined)
      if (data !== undefined) return data
    }
    return original(request, options)
  }
