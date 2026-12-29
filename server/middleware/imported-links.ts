import { getJson } from "../utils/goapi"
import { parseImportedLink } from "../utils/importedLink"

/** 옮겨 오기 전의 주소로 들어오면 지금 글이나 게시판으로 보낸다. 옮겨 온 것이 아니면 평소처럼 처리한다. */
export default defineEventHandler(async (event) => {
  if (event.method !== "GET" && event.method !== "HEAD") return
  const config = useRuntimeConfig()
  const base = (config.app.baseURL || "/").replace(/\/$/, "")
  const url = new URL(event.path, "http://nubo")
  if (!url.pathname.startsWith(`${base}/`)) return
  const link = parseImportedLink(url.pathname.slice(base.length), url.searchParams)
  if (!link) return
  if ("to" in link) return sendRedirect(event, base + link.to, 301)

  const query = new URLSearchParams(link)
  try {
    const response = await getJson(`${config.apiBaseInternal}/home/imported-post?${query}`, {}, 3_000)
    const found = JSON.parse(response.body) as { success: boolean; result: { boardId: string; postUid: number } | null }
    if (found.success && found.result) {
      const { boardId, postUid } = found.result
      return sendRedirect(event, `${base}/board/${boardId}/${postUid || "page/1"}`, 301)
    }
  } catch {
    // 찾지 못하면 원래 화면(대개 404)을 보여 준다.
  }
})
