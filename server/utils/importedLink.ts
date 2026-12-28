// 그누보드 주소를 NUBO 주소로 바꾼다. 검색 결과, 즐겨찾기, 글 안의 링크로 들어온 방문자를 위한 것이다.

/** 바로 보낼 주소이거나, GOAPI에서 글을 찾아야 하는 옛 주소 */
export type ImportedLink = { to: string } | { board: string; id: string } | { board: string; slug: string }

// NUBO가 쓰는 첫 칸. 같은 이름의 게시판이 있었더라도 NUBO 화면이 우선한다.
const OWN_PAGES = new Set(["admin", "api", "auth", "board", "goapi", "item", "search", "trade", "upload", "user"])
const BOARD = /^[A-Za-z0-9_]{1,30}$/
const PAGES = new Map([
  ["login", "/auth/login"],
  ["register", "/auth/join"],
  ["password_lost", "/auth/reset-password"],
  ["new", "/"],
  ["current_connect", "/"],
])
const CONTENTS = new Map([
  ["provision", "/terms"],
  ["privacy", "/privacy"],
])

export const parseImportedLink = (path: string, query: URLSearchParams): ImportedLink | undefined => {
  // 그누보드가 하위 폴더에 있었어도 /bbs/ 뒤는 같다.
  const page = path.match(/(?:^|\/)bbs\/([a-z_]+)\.php$/)?.[1]
  if (page === "board") {
    const board = query.get("bo_table") ?? ""
    const id = query.get("wr_id") ?? ""
    if (!BOARD.test(board)) return
    return /^[1-9]\d{0,9}$/.test(id) ? { board, id } : { to: `/board/${board}/page/1` }
  }
  if (page === "content") {
    const to = CONTENTS.get(query.get("co_id") ?? "")
    return to ? { to } : undefined
  }
  if (page) {
    const to = PAGES.get(page)
    return to ? { to } : undefined
  }

  // 짧은 주소: /free/123, /free/글-제목/
  const [, board = "", rest = "", ...more] = path.replace(/\/$/, "").split("/")
  if (more.length || !rest || rest.length > 1000 || !BOARD.test(board) || board.startsWith("_") || OWN_PAGES.has(board)) return
  if (/^[1-9]\d{0,9}$/.test(rest)) return { board, id: rest }
  if (rest.includes(".")) return
  try {
    return { board, slug: decodeURIComponent(rest) }
  } catch {
    return
  }
}
