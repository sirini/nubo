import { escapeHtml } from "~/utils/postTemplate"

const KEY = "nubo-pending-comment"
const LIFETIME = 60 * 60 * 1000
const MAX_TEXT = 10_000
export const MIN_COMMENT_LENGTH = 10

// 로그인하지 않은 방문자가 쓰던 댓글
export type PendingComment = { postUid: number; reply: number; text: string; time: number }

/** 로그인하고 돌아올 때까지 쓰던 댓글 하나만 이 브라우저에 둔다. 소셜 로그인이 새 탭에서 끝날 수 있어 localStorage를 쓴다. */
export const savePendingComment = (comment: Omit<PendingComment, "time">, now = Date.now()) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...comment, text: comment.text.slice(0, MAX_TEXT), time: now }))
  } catch {
    // 저장할 수 없는 브라우저에서는 로그인한 뒤 다시 쓴다.
  }
}

/** 이 글에 쓰던 댓글을 읽는다. 한 시간이 지난 것은 지운다. */
export const readPendingComment = (postUid: number, now = Date.now()): PendingComment | null => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<PendingComment> | null
    if (!saved) return null
    if (typeof saved.text !== "string" || typeof saved.time !== "number" || now - saved.time > LIFETIME || saved.time > now) {
      dropPendingComment()
      return null
    }
    if (saved.postUid !== postUid || !saved.text.trim()) return null
    return { postUid, reply: Number.isSafeInteger(saved.reply) ? (saved.reply as number) : 0, text: saved.text, time: saved.time }
  } catch {
    return null
  }
}

export const dropPendingComment = () => {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // 저장소를 쓸 수 없으면 지울 것도 없다.
  }
}

/** 글자만 쓴 댓글을 편집기에 넣을 문단으로 바꾼다. */
export const commentHtml = (text: string) =>
  text
    .trim()
    .split(/\r?\n/)
    .map((line) => `<p>${line.trim() ? escapeHtml(line.trimEnd()) : "&nbsp;"}</p>`)
    .join("")
