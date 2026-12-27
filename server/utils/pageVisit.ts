import { getCookie, getRequestURL, type H3Event } from "h3"
import { AUTH_KEY } from "~/types/common"
import { postJson } from "./goapi"
import { trustedRequestPeer } from "./requestPeer"

// GOAPI가 느려져도 보내지 못한 기록이 끝없이 쌓이지 않게 한다.
const MAX_RECORDING = 500
let recording = 0
let failed = 0
let warnedAt = 0

const warnFailure = () => {
  failed++
  if (Date.now() - warnedAt < 60_000) return
  console.warn(`Page access recording failed (${failed})`)
  warnedAt = Date.now()
  failed = 0
}

/** 문서 접속을 기록한다. 기록이 늦거나 실패해도 화면을 보내는 일을 막지 않는다. */
export const recordPageVisit = async (event: H3Event) => {
  if (recording >= MAX_RECORDING) return warnFailure()
  const config = useRuntimeConfig()
  const token = getCookie(event, AUTH_KEY)
  const peer = trustedRequestPeer(event)
  const pathname = getRequestURL(event).pathname
  const base = config.app?.baseURL?.replace(/\/$/, "") || ""
  const path = base && pathname.startsWith(`${base}/`) ? pathname.slice(base.length) : pathname === base ? "/" : pathname
  const record = async (access?: string) => {
    const { status } = await postJson(`${config.apiBaseInternal}/home/page-visit`, {
      ...(access ? { Authorization: `Bearer ${access}` } : {}),
      ...(peer ? { "X-Real-IP": peer } : {}),
    }, { path }, 2500)
    return status
  }
  recording++
  try {
    let status = await record(token)
    // An expired or invalid session is an anonymous document access until reauthenticated.
    if (token && status === 401) status = await record()
    if (status !== 200) warnFailure()
  } catch {
    // Recording outages must not prevent ordinary visitors from opening pages.
    warnFailure()
  } finally {
    recording--
  }
}
