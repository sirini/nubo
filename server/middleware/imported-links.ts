import { getJson } from "../utils/goapi"
import { importedPath, parseImportedLink, type ImportedPost } from "../utils/importedLink"

// 다른 프로그램에서 옮겨 온 적이 없는 사이트는 한동안 묻지 않는다.
const QUIET = 10 * 60 * 1000
let quietUntil = 0

/** 옮겨 오기 전의 주소로 들어오면 지금 글이나 게시판으로 보낸다. 옮겨 온 것이 아니면 평소처럼 처리한다. */
export default defineEventHandler(async (event) => {
  if (event.method !== "GET" && event.method !== "HEAD") return
  const config = useRuntimeConfig()
  const base = (config.app.baseURL || "/").replace(/\/$/, "")
  const url = new URL(event.path, "http://nubo")
  if (!url.pathname.startsWith(`${base}/`)) return
  const link = parseImportedLink(url.pathname.slice(base.length), url.searchParams)
  if (!link) return
  const ready = "to" in link ? base + link.to : ""
  if (ready && !("ask" in link)) return sendRedirect(event, ready, 301)

  if (Date.now() < quietUntil) return
  const query = new URLSearchParams("to" in link ? { board: "~tag", slug: "tag" } : link)
  try {
    const response = await getJson(`${config.apiBaseInternal}/home/imported-post?${query}`, {}, 3_000)
    const found = JSON.parse(response.body) as { success: boolean; error?: string; result: ImportedPost | null }
    if (found.success && found.result) return sendRedirect(event, base + importedPath(found.result), 301)
    if (found.error === "Nothing was imported") quietUntil = Date.now() + QUIET
    else if (ready) return sendRedirect(event, ready, 301)
  } catch {
    // 찾지 못하면 원래 화면(대개 404)을 보여 준다.
  }
})
