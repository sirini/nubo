import { beforeAll, describe, expect, it } from "vitest"
import {
  LOCALE_MESSAGES,
  LOCALE_REGISTRY,
  loadLocale,
  matchSupportedLocale,
  parseAcceptLanguage,
  resolveMessage,
} from "../../app/locales"

const collectKeys = (obj: Record<string, unknown>, prefix = ""): string[] => {
  const keys: string[] = []
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === "object") {
      keys.push(...collectKeys(value as Record<string, unknown>, path))
    } else {
      keys.push(path)
    }
  }
  return keys.sort()
}

describe("i18n locale core", () => {
  beforeAll(() => Promise.all(LOCALE_REGISTRY.map((item) => loadLocale(item.code))))

  it("matches exact and primary language subtags", () => {
    expect(matchSupportedLocale("ko")).toBe("ko")
    expect(matchSupportedLocale("ko-KR")).toBe("ko")
    expect(matchSupportedLocale("en_US")).toBe("en")
    expect(matchSupportedLocale("EN-gb")).toBe("en")
    expect(matchSupportedLocale("fr-FR")).toBeNull()
    expect(matchSupportedLocale("")).toBeNull()
    expect(matchSupportedLocale(null)).toBeNull()
  })

  it("parses Accept-Language header by q-weight", () => {
    expect(parseAcceptLanguage("en-US,en;q=0.9,ko;q=0.8")).toBe("en")
    expect(parseAcceptLanguage("fr-FR,fr;q=0.9,ko-KR;q=0.8,en;q=0.7")).toBe("ko")
    expect(parseAcceptLanguage("ja;q=0.9,de;q=0.5")).toBeNull()
    expect(parseAcceptLanguage("ko;q=0.4,en;q=0.9")).toBe("en")
  })

  it("resolves messages with interpolation and safe fallback", () => {
    expect(resolveMessage("ko", "nav.home")).toBe("홈")
    expect(resolveMessage("en", "nav.home")).toBe("Home")
    expect(resolveMessage("en", "noti.unreadCount", { count: 3 })).toBe("3 unread notifications")
    expect(resolveMessage("ko", "noti.unreadCount", { count: 3 })).toBe("읽지 않은 알림 3개")
    expect(resolveMessage("en", "nonexistent.key")).toBe("nonexistent.key")
  })

  it("keeps all registered language packs in key parity with ko", () => {
    const baseKeys = collectKeys(LOCALE_MESSAGES.ko as unknown as Record<string, unknown>)
    for (const def of LOCALE_REGISTRY) {
      const targetKeys = collectKeys(LOCALE_MESSAGES[def.code] as unknown as Record<string, unknown>)
      expect(targetKeys).toEqual(baseKeys)
    }
  })
})
