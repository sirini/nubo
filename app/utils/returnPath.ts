const MAX_LENGTH = 500

/**
 * 로그인한 뒤 돌아갈 주소를 확인한다. 이 사이트 안의 화면이 아니면 빈 글자를 돌려준다.
 * 소셜 로그인은 GOAPI의 pkg/utils/return_path.go가 다시 확인하므로 규칙이 같아야 한다.
 */
export const returnPath = (raw: unknown): string => {
  if (typeof raw !== "string" || raw.length < 2 || raw.length > MAX_LENGTH) return ""
  // "//"와 "/\"는 다른 사이트로 나가는 주소가 된다.
  if (!/^\/(?!\/)[!-[\]-~]+$/.test(raw)) return ""
  try {
    const path = decodeURIComponent(raw.split(/[?#]/, 1)[0] as string)
    // 로그인 화면으로 되돌아오면 제자리를 맴돈다.
    return path === "/auth" || path.startsWith("/auth/") ? "" : raw
  } catch {
    return ""
  }
}
