import type { Pair } from "./common"

export const CATEGORY_NAME_LIMIT = 30

// 관리 화면에서 읽은 분류. posts는 지우지 않은 글의 수다.
export type BoardCategory = Pair & { posts: number }

// 고치는 중인 분류. uid가 0이면 아직 저장하지 않은 것이다. removed면 저장할 때 지우고 글을 moveTo(다른 줄의 key)로 옮긴다.
export type CategoryRow = BoardCategory & { key: number; removed: boolean; moveTo: number }

// 저장할 분류 전체. items의 순서가 화면의 순서이고, to는 글을 옮길 분류의 순서다.
export type CategoryEdit = {
  items: Pair[]
  removed: { uid: number; to: number }[]
}

let lastKey = 0
export const categoryRow = (name = "", uid = 0, posts = 0): CategoryRow => ({ uid, name, posts, key: ++lastKey, removed: false, moveTo: 0 })

const keptRows = (rows: CategoryRow[]) => rows.filter((row) => !row.removed)

// 저장할 수 없는 이유. 저장할 수 있으면 빈 글자를 돌려준다.
export const categoryProblem = (rows: CategoryRow[]) => {
  const names = keptRows(rows).map((row) => row.name.trim().replace(/\s+/g, " ").toLowerCase())
  if (!names.length) return "분류를 하나 이상 남겨 주세요"
  if (names.includes("")) return "이름이 빈 분류가 있습니다"
  const same = names.find((name, index) => names.indexOf(name) !== index)
  return same ? `이름이 같은 분류가 있습니다: ${same}` : ""
}

// 옮길 곳을 고르지 않았거나 그 분류도 지웠으면 첫 분류로 옮긴다.
export const categoryTarget = (rows: CategoryRow[], row: CategoryRow) => {
  const kept = keptRows(rows)
  return kept.find((other) => other.key === row.moveTo) ?? kept[0]
}

export const categoryEditOf = (rows: CategoryRow[]): CategoryEdit => {
  const kept = keptRows(rows)
  return {
    items: kept.map(({ uid, name }) => ({ uid, name })),
    removed: rows.filter((row) => row.removed).map((row) => ({ uid: row.uid, to: Math.max(0, kept.findIndex((other) => other.key === categoryTarget(rows, row)?.key)) })),
  }
}
