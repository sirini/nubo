import type { LocaleMessagesSchema } from "./ko"
import type { DeepStringRecord, DotPath, LocaleDefinition } from "./types"

export type LocaleMessages = DeepStringRecord<LocaleMessagesSchema>
export type MessageKey = DotPath<LocaleMessagesSchema>

/**
 * 지원하는 언어팩 레지스트리.
 * 새 언어(예: ja, zh-CN)를 추가할 때는 해당 메시지 파일을 추가하고
 * 아래 배열과 localeLoaders에 등록하면 자동으로 스위처와 SSR 감지에 반영됩니다.
 */
export const LOCALE_REGISTRY = [
  {
    code: "ko",
    label: "Korean",
    nativeLabel: "한국어",
    htmlLang: "ko",
    dir: "ltr",
  },
  {
    code: "en",
    label: "English",
    nativeLabel: "English",
    htmlLang: "en",
    dir: "ltr",
  },
] as const satisfies readonly LocaleDefinition[]

export type SupportedLocale = (typeof LOCALE_REGISTRY)[number]["code"]

export const DEFAULT_LOCALE: SupportedLocale = "ko"

// 언어팩은 크므로 브라우저는 지금 쓰는 언어만 받는다. loadLocale로 읽은 뒤에 쓸 수 있다.
const localeLoaders: Record<SupportedLocale, () => Promise<LocaleMessages>> = {
  ko: () => import("./ko").then((module) => module.ko),
  en: () => import("./en").then((module) => module.en),
}

export const LOCALE_MESSAGES: Partial<Record<SupportedLocale, LocaleMessages>> = {}

export const loadLocale = async (code: SupportedLocale) => {
  LOCALE_MESSAGES[code] ??= await localeLoaders[code]()
}

export const SUPPORTED_LOCALE_CODES: readonly SupportedLocale[] = LOCALE_REGISTRY.map(
  (item) => item.code,
)

export const getLocaleDefinition = (code: SupportedLocale): LocaleDefinition => {
  return LOCALE_REGISTRY.find((item) => item.code === code) ?? LOCALE_REGISTRY[0]
}

/**
 * 입력 문자열(예: "ko", "ko-KR", "en_US")을 지원하는 언어 코드로 정규화 매칭합니다.
 * 정확 일치를 우선하고, 없으면 언어 기본 서브태그(예: "en-GB" -> "en")로 매칭합니다.
 */
export const matchSupportedLocale = (raw?: string | null): SupportedLocale | null => {
  if (!raw) return null
  const normalized = raw.trim().replaceAll("_", "-").toLowerCase()
  if (!normalized) return null

  const exact = LOCALE_REGISTRY.find((item) => item.code.toLowerCase() === normalized)
  if (exact) return exact.code

  const primary = normalized.split("-")[0]
  if (!primary) return null
  const byPrimary = LOCALE_REGISTRY.find(
    (item) => item.code.toLowerCase().split("-")[0] === primary,
  )
  return byPrimary ? byPrimary.code : null
}

/**
 * HTTP Accept-Language 헤더(예: "en-US,en;q=0.9,ko;q=0.8")를 q 가중치 순으로 파싱해
 * 지원하는 첫 번째 언어를 반환합니다.
 */
export const parseAcceptLanguage = (header?: string | null): SupportedLocale | null => {
  if (!header) return null
  const candidates = header
    .split(",")
    .map((entry, index) => {
      const [rawTag, ...params] = entry.trim().split(";")
      const tag = (rawTag || "").trim()
      let q = 1
      for (const param of params) {
        const [k, v] = param.trim().split("=")
        if (k === "q" && v) {
          const parsed = Number.parseFloat(v)
          if (Number.isFinite(parsed)) q = parsed
        }
      }
      return { tag, q, index }
    })
    .filter((item) => item.tag.length > 0 && item.q > 0)
    .sort((a, b) => (b.q !== a.q ? b.q - a.q : a.index - b.index))

  for (const candidate of candidates) {
    const matched = matchSupportedLocale(candidate.tag)
    if (matched) return matched
  }
  return null
}

// 같은 문구를 한 화면에서 수십 번 찾으므로 찾은 결과를 언어팩마다 기억한다. 언어팩은 읽은 뒤에 바뀌지 않는다.
const found = new WeakMap<object, Map<string, string | null>>()
const lookupDotPath = (messages: LocaleMessages | undefined, key: string): string | null => {
  if (!messages) return null
  let cache = found.get(messages)
  if (!cache) found.set(messages, (cache = new Map()))
  let text = cache.get(key)
  if (text === undefined) {
    text = findDotPath(messages, key)
    if (cache.size < 5000) cache.set(key, text)
  }
  return text
}

const findDotPath = (messages: LocaleMessages, key: string): string | null => {
  const segments = key.split(".")
  let current: unknown = messages
  for (const segment of segments) {
    if (current && typeof current === "object" && segment in current) {
      current = (current as Record<string, unknown>)[segment]
    } else {
      return null
    }
  }
  return typeof current === "string" ? current : null
}

export const interpolateMessage = (
  template: string,
  params?: Record<string, string | number>,
): string => {
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    return Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match
  })
}

/**
 * 현재 로케일 -> en -> ko 순으로(읽어 둔 언어만) 안전하게 메시지를 조회하고 파라미터를 치환합니다.
 */
export const resolveMessage = (
  locale: SupportedLocale,
  key: string,
  params?: Record<string, string | number>,
): string => {
  const value =
    lookupDotPath(LOCALE_MESSAGES[locale], key) ??
    (locale !== "en" ? lookupDotPath(LOCALE_MESSAGES.en, key) : null) ??
    (locale !== "ko" ? lookupDotPath(LOCALE_MESSAGES.ko, key) : null) ??
    key

  return interpolateMessage(value, params)
}
