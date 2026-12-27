import { createHash } from "node:crypto"
import { promisify } from "node:util"
import { gzip } from "node:zlib"
import { matchSupportedLocale, parseAcceptLanguage } from "~/locales"
import { AUTH_KEY, HIT_KEY, REFRESH_KEY, VISIT_KEY } from "~/types/common"

// 로그인하지 않은 방문자에게 보내는 완성된 화면을 메모리에 저장한다.
// 로그인 정보가 있는 요청은 절대 저장하지도, 저장한 화면으로 답하지도 않는다.

/** 상대 시각("3분 전")이나 예약된 일정처럼 변경 없이도 달라지는 부분을 위해 오래 두지 않는다. */
export const PAGE_LIFETIME = 30_000

const PRIVATE_PATHS = /^\/(?:api|_nuxt|__nuxt[^/]*|_ipx|_scripts|_i18n|goapi|upload|admin|auth|user|health|ready|version)(?:\/|$)/
const WRITING_PATHS = /\/(?:write|edit)\/?$/
// 화면을 그릴 때 쓰지 않는 쿠키. 여기 없는 쿠키는 스킨이 읽을 수 있으므로 값마다 따로 저장한다.
const IGNORED_COOKIES = new RegExp(`^(?:${VISIT_KEY}|${HIT_KEY}|_ga.*|_gid|_gat.*|_gcl_.*|_fbp|_fbc|wcs_bt|_wp_uid|_clck|_clsk)$`)
const LOCALE_COOKIE = "nubo-locale"

export type PageRequest = {
  method: string
  host: string
  url: string
  baseURL: string
  cookies: Record<string, string>
  acceptLanguage?: string
  authorization?: string
}

/** 같은 화면이 나오는 요청끼리 같은 값을 준다. 저장하면 안 되는 요청이면 undefined. */
export const pageCacheKey = (request: PageRequest, defaultLocale: string): string | undefined => {
  if (request.method !== "GET" || request.authorization) return
  if (request.cookies[AUTH_KEY] !== undefined || request.cookies[REFRESH_KEY] !== undefined) return
  const base = request.baseURL.replace(/\/$/, "")
  const path = request.url.split("?")[0] || "/"
  if (base && path !== base && !path.startsWith(`${base}/`)) return
  const route = path.slice(base.length) || "/"
  if (PRIVATE_PATHS.test(route) || WRITING_PATHS.test(route) || /\.[a-z0-9]+$/i.test(route)) return
  if (request.url.length > 1000) return

  const cookies = Object.entries(request.cookies)
    .filter(([name]) => name !== LOCALE_COOKIE && !IGNORED_COOKIES.test(name))
    .sort(([left], [right]) => (left < right ? -1 : 1))
  const locale =
    matchSupportedLocale(request.cookies[LOCALE_COOKIE]) ??
    parseAcceptLanguage(request.acceptLanguage) ??
    defaultLocale
  const key = JSON.stringify([request.host, request.url, locale, cookies])
  return key.length > 4000 ? undefined : key
}

export type CachedPage = {
  version: string
  created: number
  etag: string
  contentType: string
  gzipped: Buffer
}

/** 미들웨어가 화면을 그리는 요청에 남기는 표시 */
export type PageCacheContext = {
  key: string
  version: string
  finish: (page?: CachedPage) => void
  storing: boolean
}

const compress = promisify(gzip)

/** 화면을 압축된 채로 보관하고, 정한 용량을 넘으면 오래 쓰지 않은 것부터 버린다. */
export class PageCache {
  private pages = new Map<string, CachedPage>()
  private pending = new Map<string, Promise<CachedPage | undefined>>()
  private bytes = 0

  constructor(private limit: number) {}

  get enabled() {
    return this.limit > 0
  }

  get(key: string, version: string, now = Date.now()): CachedPage | undefined {
    const page = this.pages.get(key)
    if (!page) return
    if (page.version !== version || now - page.created > PAGE_LIFETIME) {
      this.remove(key)
      return
    }
    // 다시 넣어 가장 최근에 쓴 것으로 표시한다.
    this.pages.delete(key)
    this.pages.set(key, page)
    return page
  }

  /** 같은 화면을 이미 그리고 있으면 그 결과를 기다릴 수 있는 약속을 준다. */
  waiting(key: string, version: string) {
    return this.pending.get(`${version} ${key}`)
  }

  /** 이 요청이 화면을 그린다고 알린다. 끝나면 돌려준 함수를 반드시 한 번 부른다. */
  start(key: string, version: string) {
    const id = `${version} ${key}`
    let finish: (page?: CachedPage) => void = () => {}
    const promise = new Promise<CachedPage | undefined>((resolve) => {
      finish = resolve
    })
    this.pending.set(id, promise)
    return (page?: CachedPage) => {
      if (this.pending.get(id) === promise) this.pending.delete(id)
      finish(page)
    }
  }

  async store(key: string, version: string, html: string, contentType: string): Promise<CachedPage> {
    const created = Date.now()
    const gzipped = await compress(html, { level: 6 })
    const etag = `"${createHash("sha256").update(gzipped).digest("base64url").slice(0, 22)}"`
    const page = { version, created, etag, contentType, gzipped }
    this.remove(key)
    const size = this.size(key, page)
    if (size <= this.limit / 4) {
      this.pages.set(key, page)
      this.bytes += size
      while (this.bytes > this.limit) {
        const oldest = this.pages.keys().next().value
        if (oldest === undefined) break
        this.remove(oldest)
      }
    }
    return page
  }

  private size(key: string, page: CachedPage) {
    return page.gzipped.length + key.length * 2 + 300
  }

  private remove(key: string) {
    const page = this.pages.get(key)
    if (!page) return
    this.pages.delete(key)
    this.bytes -= this.size(key, page)
  }
}

const configured = Number(process.env.NUBO_PAGE_CACHE_MB ?? 64)
export const pageCache = new PageCache((Number.isFinite(configured) && configured > 0 ? configured : 0) * 1024 * 1024)
