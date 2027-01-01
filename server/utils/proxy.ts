// server/utils/proxy.ts
import {
  appendHeader,
  getCookie,
  getHeader,
  getQuery,
  readRawBody,
  setResponseStatus,
  setHeader,
  type H3Event,
} from "h3"
import { markContentChanged } from "./contentVersion"
import { trustedRequestPeer } from "./requestPeer"
import { createHash } from "node:crypto"
import { $fetch as ofetch } from "ofetch"
import { useRuntimeConfig } from "#imports"
import { AUTH_KEY, CODE, REFRESH_KEY } from "~/types/common"

type RefreshResult = {
  token: string
  setCookies: string[]
}

const refreshRequests = new Map<string, Promise<RefreshResult>>()
// 갱신 토큰은 한 번만 쓸 수 있다. 갱신이 끝나기 전에 떠난 요청은 이미 쓴 토큰을 들고 오므로, 잠시 같은 결과를 돌려준다.
const REFRESH_REUSE = 30_000

const forwardSetCookies = (event: H3Event, headers: Headers) => {
  for (const cookie of headers.getSetCookie()) {
    appendHeader(event, "set-cookie", cookie)
  }
}

const refreshAccessToken = (refreshUrl: string, cookie: string) => {
  // 다른 쿠키가 달라도 갱신 토큰이 같으면 같은 갱신이다.
  const refreshToken = cookie.split(/;\s*/).find((item) => item.startsWith(`${REFRESH_KEY}=`)) ?? cookie
  const key = createHash("sha256").update(refreshToken).digest("hex")
  const pending = refreshRequests.get(key)
  if (pending) return pending

  const request = ofetch
    .raw<{
      success: boolean
      error: string
      code: number
      result: unknown
    }>(refreshUrl, {
      method: "POST",
      headers: { cookie },
      ignoreResponseError: true,
    })
    .then((response) => {
      const result = response._data
      if (response.status !== 200 || !result?.success || typeof result.result !== "string") {
        throw new Error(result?.error || "Session refresh failed")
      }
      return { token: result.result, setCookies: response.headers.getSetCookie() }
    })

  refreshRequests.set(key, request)
  void request.then(
    () => setTimeout(() => refreshRequests.delete(key), REFRESH_REUSE).unref?.(),
    () => refreshRequests.delete(key),
  )
  return request
}

/**
 * 화면을 그리는 요청의 로그인을 갱신한다. 새 쿠키를 화면 응답에 실어야 브라우저의 로그인이 이어진다.
 * 새 접근 토큰을 돌려주고, 갱신할 수 없으면 undefined를 돌려준다.
 */
export const refreshPageSession = (event: H3Event): Promise<string | undefined> =>
  (event.context.pageSession ??= (async () => {
    if (!getCookie(event, REFRESH_KEY)) return
    const refreshed = await refreshAccessToken(`${useRuntimeConfig().apiBaseInternal}/auth/refresh`, getHeader(event, "cookie") || "")
      .catch(() => undefined)
    for (const cookie of refreshed?.setCookies ?? []) appendHeader(event, "set-cookie", cookie)
    return refreshed?.token
  })())

export const sessionExpired = (event: H3Event) => {
  setResponseStatus(event, 401)
  return { success: false, error: "Session Expired", code: CODE.EXPIRED, result: null }
}

// 그대로 내려받게 하는 파일
const FILE_TYPES = ["text/csv", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"]

export const safeProxyRequest = async (event: H3Event, targetUrl: string) => {
  const config = useRuntimeConfig()
  const token = getCookie(event, AUTH_KEY)
  const method = event.node.req.method
  const query = getQuery(event)
  const binaryFile = (query.format === "csv" && /\/admin\/system\/(logs|audit|visits)$/.test(targetUrl)) || targetUrl.endsWith("/admin/user/export")
  const contentType = getHeader(event, "content-type")
  const peer = trustedRequestPeer(event)
  const passedHeaders: Record<string, string> = peer ? { "X-Real-IP": peer } : {}
  // 익명 글을 고치고 지우는 열쇠. 주소에 넣으면 웹 서버의 기록에 남으므로 헤더로만 받는다.
  const anonymousKey = getHeader(event, "x-nubo-anonymous-key")
  if (anonymousKey) passedHeaders["X-Nubo-Anonymous-Key"] = anonymousKey

  // 요청 데이터를 스트림이 아닌 '원시 바이너리 Buffer' 형태로 메모리에 통째로 복사 (POST FormData용)
  const rawBody =
    method !== "GET" && method !== "HEAD"
      ? await readRawBody(event, false).catch(() => undefined)
      : undefined

  // 메모리에 박제해 둔 rawBody 버퍼를 실어서 백엔드에 1차 요청
  let response = await ofetch.raw(targetUrl, {
    method,
    body: rawBody,
    query,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...passedHeaders,
      ...(contentType ? { "content-type": contentType } : {}), // 원본 멀티파트 헤더 토스
    },
    responseType: binaryFile ? "arrayBuffer" : undefined,
    ignoreResponseError: true,
  })

  // 만약 백엔드가 401 Unauthorized를 반환했다면 가로채서 토큰 갱신 진행
  if (response.status === 401) {
    try {
      const cookie = getHeader(event, "cookie") || ""
      if (!cookie) return sessionExpired(event)
      const refreshUrl = `${config.apiBaseInternal}/auth/refresh`

      const refreshed = await refreshAccessToken(refreshUrl, cookie)
      for (const setCookie of refreshed.setCookies) {
        appendHeader(event, "set-cookie", setCookie)
      }

      // 만료되었을 때, 소멸한 스트림 대신 메모리의 rawBody 버퍼 사용
      response = await ofetch.raw(targetUrl, {
        method,
        body: rawBody,
        query,
        headers: {
          Authorization: `Bearer ${refreshed.token}`,
          ...passedHeaders,
          ...(contentType ? { "content-type": contentType } : {}),
        },
        responseType: binaryFile ? "arrayBuffer" : undefined,
        ignoreResponseError: true,
      })
      if (response.status === 401) return sessionExpired(event)
    } catch {
      return sessionExpired(event)
    }
  }

  // 저장해 둔 화면을 바로 새로 그리게 한다. 무엇이 바뀌었는지는 GOAPI가 센다.
  if (method !== "GET" && method !== "HEAD") markContentChanged()

  // 최종 결과 세팅
  setResponseStatus(event, response.status)

  forwardSetCookies(event, response.headers)
  const fileType = FILE_TYPES.find((type) => response.headers.get("content-type")?.startsWith(type))
  if (fileType) {
    setHeader(event, "Content-Type", fileType === "text/csv" ? "text/csv; charset=utf-8" : fileType)
    setHeader(event, "Cache-Control", "no-store")
    const timezone = response.headers.get("x-nubo-log-timezone")
    if (timezone) setHeader(event, "X-Nubo-Log-Timezone", timezone)
    const disposition = response.headers.get("content-disposition")
    if (disposition) setHeader(event, "Content-Disposition", disposition)
  }

  if (binaryFile && response._data instanceof ArrayBuffer) {
    if (fileType) {
      // Response.text() strips the UTF-8 BOM; pass bytes unchanged for spreadsheet downloads.
      return new Uint8Array(response._data)
    }
    const errorBody = new TextDecoder().decode(response._data)
    try { return JSON.parse(errorBody) } catch { return errorBody }
  }
  return response._data
}
