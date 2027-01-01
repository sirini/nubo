export const ANONYMOUS_KEY_HEADER = "X-Nubo-Anonymous-Key"

const HOUR = 60 * 60 * 1000

// 글 하나에서 쓰는 열쇠. post는 그 글을 이 브라우저에서 썼는지, comments는 이 브라우저에서 쓴 댓글이다.
export type AnonymousKey = { key: string; post: boolean; comments: number[] }
export type AnonymousKeys = Record<string, AnonymousKey>

/** 글마다 새로 만들어 서로 이을 수 없게 한다. */
export const newAnonymousKey = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, "0")).join("")

/** 브라우저에 저장된 값은 깨져 있을 수 있으므로 모양이 맞는 것만 쓴다. */
export const readAnonymousKeys = (text: string | null): AnonymousKeys => {
  const keys: AnonymousKeys = {}
  try {
    for (const [postUid, value] of Object.entries(JSON.parse(text || "{}") ?? {})) {
      const { key, post, comments } = (value ?? {}) as Partial<AnonymousKey>
      if (!/^\d+$/.test(postUid) || typeof key !== "string" || !/^[0-9a-f]{64}$/.test(key)) continue
      keys[postUid] = { key, post: post === true, comments: Array.isArray(comments) ? comments.filter(Number.isSafeInteger) : [] }
    }
  } catch {
    return {}
  }
  return keys
}

export const anonymousHeaders = (key?: string): Record<string, string> => (key ? { [ANONYMOUS_KEY_HEADER]: key } : {})

/** 서버와 같이 시각을 한 시간 단위로 내린다. */
export const anonymousTime = (now: number) => now - (now % HOUR)
