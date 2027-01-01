// 그누보드, 라이믹스, 워드프레스 주소를 NUBO 주소로 바꾼다. 검색 결과, 즐겨찾기, 글 안의 링크로 들어온 방문자를 위한 것이다.

/** 바로 보낼 주소이거나, GOAPI에서 글이나 게시판을 찾아야 하는 옛 주소 */
// 옮겨 온 사이트에서만 보낼 주소는 ask를 붙인다. 옮긴 적이 없는 사이트에서는 없는 화면이어야 한다.
export type ImportedLink = { to: string; ask?: true } | { id: string } | { board: string } | { board: string; id: string } | { board: string; slug: string } | { slug: string }

// NUBO가 쓰는 첫 칸. 같은 이름의 게시판이 있었더라도 NUBO 화면이 우선한다.
const OWN_PAGES = new Set([
  "admin", "api", "auth", "board", "delete-account", "disclaimer", "goapi", "health", "install", "item", "new", "newsletter", "page", "privacy", "ready", "search", "sticker",
  "suggestion", "support", "terms", "trade", "upload", "user", "version",
])
const BOARD = /^[A-Za-z0-9_]{1,30}$/
// 라이믹스의 게시판 주소에는 -도 쓸 수 있다.
const MID = /^[A-Za-z0-9_-]{1,40}$/
const NUMBER = /^[1-9]\d{0,9}$/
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

const ACTIONS = new Map([
  ["dispMemberLoginForm", "/auth/login"],
  ["dispMemberSignUpForm", "/auth/join"],
  ["dispMemberFindAccount", "/auth/reset-password"],
])

/** 라이믹스: /123, /free/123/comment/456, /free/entry/제목, /free/category/9, /?mid=free&document_srl=123 */
const parseRhymixLink = (path: string, query: URLSearchParams): ImportedLink | undefined => {
  // 하위 폴더에 있었어도 index.php 뒤는 같다.
  if (path === "/" || /\/index\.php$/.test(path)) {
    const mid = query.get("mid") ?? ""
    const id = query.get("document_srl") ?? ""
    if (NUMBER.test(id)) return { id }
    const to = ACTIONS.get(query.get("act") ?? "")
    if (to) return { to }
    if (MID.test(mid)) return { board: mid }
    return path === "/" ? undefined : { to: "/" }
  }
  const parts = path.replace(/^\/|\/$/g, "").split("/")
  const [mid = "", second = "", third = ""] = parts
  if (parts.length === 1) return NUMBER.test(mid) ? { id: mid } : undefined
  if (!MID.test(mid) || mid.startsWith("_") || OWN_PAGES.has(mid)) return
  if (parts.length === 4 && NUMBER.test(second) && third === "comment") return { board: mid, id: second }
  if (parts.length === 3 && ["category", "page"].includes(second) && NUMBER.test(third)) return { board: mid }
  if (parts.length === 3 && second === "entry") {
    try {
      return { board: mid, slug: decodeURIComponent(third) }
    } catch {
      return
    }
  }
  // 이름에 -가 든 게시판. 나머지는 그누보드의 짧은 주소와 같다.
  if (parts.length === 2 && NUMBER.test(second)) return { board: mid, id: second }
}

// 워드프레스에서 글이 아닌 것을 찾을 때 쓰는 이름. GOAPI의 ImportedPage, ImportedCategory와 같다.
const PAGE = "~page"
const CATEGORY = "~category"

const decoded = (text: string) => {
  try {
    return decodeURIComponent(text)
  } catch {
    return
  }
}

/** 워드프레스: /?p=12, /?page_id=3, /?cat=4, /category/여행/, /tag/바다/, /2024/05/12/글-제목/, /글-제목/ */
const parseWordPressLink = (path: string, query: URLSearchParams): ImportedLink | undefined => {
  if (path === "/" || path.endsWith("/index.php")) {
    for (const [name, board] of [["p", ""], ["page_id", PAGE], ["cat", CATEGORY]] as const) {
      const id = query.get(name) ?? ""
      if (NUMBER.test(id)) return board ? { board, id } : { id }
    }
    return
  }
  // 글의 뒷장, 목록의 뒷장, 구독과 모바일 화면은 원래 글이나 목록으로 보낸다.
  const parts = path.replace(/\/(?:page\/\d+|comment-page-\d+|feed|amp|embed)\/?$/, "").replace(/^\/|\/$/g, "").split("/")
  const first = parts[0]!
  // 날짜로 모아 보던 목록(/2024/05)의 달을 글 번호로 읽지 않는다.
  if (/^\d{4}$/.test(first) && parts.slice(1).every((part) => /^\d{1,2}$/.test(part))) return
  if (path.length > 1000 || parts.length > 6 || first.startsWith("_") || first.startsWith("wp-") || OWN_PAGES.has(first) || parts.some((part) => !part || part.includes("."))) return
  const slug = decoded(parts.at(-1)!)
  if (!slug) return
  if (parts.length > 1 && first === "category") return { board: CATEGORY, slug }
  if (parts.length === 2 && first === "tag" && !NUMBER.test(slug)) return { to: `/search/tag/${encodeURIComponent(slug.replaceAll("-", ""))}`, ask: true }
  // /분류/글-제목/ 에서 분류가 영문이면 그누보드의 짧은 주소와 같아 아래에서 찾는다.
  if (/^\d+$/.test(slug) || (parts.length === 2 && BOARD.test(first))) return
  return { slug }
}

export type ImportedPost = { boardId: string; postUid: number; categoryUid?: number; page?: string }

/** GOAPI가 찾아 준 글, 분류, 게시판, 사이트 화면의 지금 주소 */
export const importedPath = ({ boardId, postUid, categoryUid, page }: ImportedPost) => {
  if (page) return `/page/${page}`
  return `/board/${boardId}/${postUid || `page/1${categoryUid ? `?category=${categoryUid}` : ""}`}`
}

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

  const date = /^\/\d{4}\/\d{1,2}\/?$/.test(path)
  const rhymix = date ? undefined : parseRhymixLink(path, query)
  const wordpress = parseWordPressLink(path, query)
  // 라이믹스는 주소를 모르면 첫 화면으로 보낸다.
  if (rhymix && !(wordpress && "to" in rhymix)) return rhymix
  if (wordpress || date) return wordpress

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
