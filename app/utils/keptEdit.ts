import type { WriteDraftParam } from "~/types/board"

// 이미 올린 글을 고치다가 나갔을 때 이 브라우저에 남겨 두는 내용
export type KeptEdit = {
  userUid: number
  // 고치기 시작했을 때 글의 마지막 수정 시각. 그 뒤에 다른 곳에서 고쳤는지 알아본다.
  base: number
  updatedAt: number
  draft: WriteDraftParam
}

const LIMIT = 10
const DAYS = 30 * 24 * 60 * 60 * 1000

/** 저장소의 값은 깨져 있을 수 있으므로 모양을 확인하고, 오래된 것과 넘치는 것을 버린다. */
export const readKeptEdits = (value: unknown, now: number): Record<string, KeptEdit> => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {}
  return Object.fromEntries(
    Object.entries(value as Record<string, KeptEdit>)
      .filter(([, edit]) => edit && typeof edit.userUid === "number" && typeof edit.base === "number" && edit.updatedAt > now - DAYS && typeof edit.draft?.content === "string")
      .sort(([, a], [, b]) => b.updatedAt - a.updatedAt)
      .slice(0, LIMIT),
  )
}

/** 고쳤는지 견줄 때는 저장한 시각을 뺀다. */
export const sameDraft = (a: WriteDraftParam, b: WriteDraftParam) =>
  JSON.stringify({ ...a, updatedAt: 0, savedUid: 0 }) === JSON.stringify({ ...b, updatedAt: 0, savedUid: 0 })

const KEY = "nubo-kept-edits"

// 여러 탭에서 함께 고쳐도 서로 지우지 않도록, 들고 있던 값 대신 저장소를 그때그때 읽고 쓴다.
const stored = (now: number) => {
  try {
    return readKeptEdits(JSON.parse(localStorage.getItem(KEY) ?? "{}"), now)
  } catch {
    return {}
  }
}

export const findKeptEdit = (postUid: number): KeptEdit | undefined => stored(Date.now())[String(postUid)]

/** 글 하나의 내용을 남긴다. 내용을 주지 않으면 지운다. */
export const storeKeptEdit = (postUid: number, edit?: KeptEdit) => {
  const now = Date.now()
  const { [String(postUid)]: _, ...others } = stored(now)
  try {
    localStorage.setItem(KEY, JSON.stringify(readKeptEdits(edit ? { ...others, [String(postUid)]: edit } : others, now)))
  } catch {
    // 저장소가 막혔거나 가득 찬 브라우저에서도 글은 계속 고칠 수 있어야 한다.
  }
}
