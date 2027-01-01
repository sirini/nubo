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

const write = (edits: Record<string, KeptEdit>, now: number) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(readKeptEdits(edits, now)))
  } catch {
    // 저장소가 막혔거나 가득 찬 브라우저에서도 글은 계속 고칠 수 있어야 한다.
  }
}

/** 글을 고칠 때마다 자리를 따로 둔다. 지난번에 남긴 내용을 어떻게 할지 고르기 전에 글자를 쳐도 그것을 덮어쓰지 않는다. */
export const keptEditKey = (postUid: number, now = Date.now()) => `${postUid}:${now}`

const isOf = (key: string, postUid: number) => key === String(postUid) || key.startsWith(`${postUid}:`)

/** 글 하나에 남긴 내용을 최근 것부터 준다. */
export const findKeptEdits = (postUid: number) =>
  Object.entries(stored(Date.now()))
    .filter(([key]) => isOf(key, postUid))
    .map(([key, edit]) => ({ key, edit }))

/** 내용을 남긴다. 내용을 주지 않으면 지운다. */
export const storeKeptEdit = (key: string, edit?: KeptEdit) => {
  const now = Date.now()
  const { [key]: _, ...others } = stored(now)
  write(edit ? { ...others, [key]: edit } : others, now)
}

/** 글 하나에 남긴 내용을 모두 지운다. */
export const dropKeptEdits = (postUid: number) => {
  const now = Date.now()
  write(Object.fromEntries(Object.entries(stored(now)).filter(([key]) => !isOf(key, postUid))), now)
}
