import type { LocationQuery } from "vue-router"

export const BOARD_SORTS = ["", "views", "likes", "comments"] as const
export type BoardSort = (typeof BOARD_SORTS)[number]
// 목록에서 고른 분류와 순서. 0과 빈 문자열은 고르지 않은 것이다.
export type BoardChoice = { category: number; sort: BoardSort }

const first = (value: LocationQuery[string] | undefined) => (Array.isArray(value) ? value[0] : value) ?? ""
const positive = (value: string) => (/^[1-9]\d{0,9}$/.test(value) ? Number(value) : 0)

export const boardChoiceFromQuery = (query: LocationQuery): BoardChoice => ({
  category: positive(first(query.category)),
  sort: BOARD_SORTS.find((sort) => sort === first(query.sort)) ?? "",
})

export const boardChoiceToQuery = ({ category, sort }: BoardChoice): Record<string, string> => ({
  ...(category > 0 ? { category: String(category) } : {}),
  ...(sort ? { sort } : {}),
})

export const withQuery = (path: string, query: Record<string, string>) => {
  const text = new URLSearchParams(query).toString()
  return text ? `${path}?${text}` : path
}

/** 글에서 목록으로 돌아갈 주소. 글을 열 때 붙인 쪽 번호와 고른 조건을 되살린다. */
export const boardListPath = (id: string, query: LocationQuery) =>
  withQuery(`/board/${id}/page/${positive(first(query.page)) || 1}`, boardChoiceToQuery(boardChoiceFromQuery(query)))

/** 지금 쪽을 가운데 둔 쪽 번호들 */
export const pageNumbers = (page: number, count: number, size = 5): number[] => {
  const start = Math.max(1, Math.min(page - Math.floor(size / 2), count - size + 1))
  return Array.from({ length: Math.min(size, count) }, (_, index) => start + index)
}

/** 쪽마다 공지가 자리를 차지하므로, 그만큼 뺀 글 수로 나눈다. 서버가 목록을 나누는 방식과 같다. */
export const boardPageCount = (total: number, rowCount: number, notices: number) =>
  Math.max(1, Math.ceil(total / Math.max(1, notices < rowCount ? rowCount - notices : rowCount)))

const DAY = 24 * 60 * 60 * 1000
export const isNewPost = (submitted: number, now: number) => submitted > 0 && now - submitted < DAY

/** 글이나 댓글을 올린 뒤에 고쳤는지. 올리자마자 고친 1분은 세지 않는다. */
export const wasEdited = (submitted: number, modified: number) => modified - submitted > 60_000
