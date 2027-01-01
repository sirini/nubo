import type { H3Event } from "h3"

// 이름과 제목은 v2.1.1 이하의 GOAPI가 보내지 않는다.
export type SitemapSource = {
  boards: { id: string; name?: string; info?: string; modified: number }[]
  posts: { boardId: string; uid: number; title?: string; modified: number }[]
  items: { slug: string; name?: string; modified: number }[]
  /** 운영자가 만든 고정 화면. v2.8.0 이하의 GOAPI는 보내지 않는다. */
  pages?: { slug: string; name: string; modified: number }[]
}

// 홈 스킨이 skin.json의 sitemap에 적은 화면
export type SitemapPage = { path: string; title?: string; text?: string }

type Envelope<T> = { success: boolean; result: T }

// 공개된 게시판, 글, 아이템과 지금 쓰는 홈 스킨의 화면. 비공개 게시판과 비밀글은 GOAPI가 빼고 준다.
export const loadSitemap = async (event: H3Event) => {
  const config = useRuntimeConfig(event)
  const [source, skins] = await Promise.all([
    $fetch<Envelope<SitemapSource>>(`${config.apiBaseInternal}/home/sitemap`, { timeout: 10000 }),
    $fetch<Envelope<{ home?: string }>>(`${config.apiBaseInternal}/skin/settings`, { timeout: 5000 }).catch(() => null),
  ])
  if (!source.success) throw createError({ statusCode: 503 })
  const home = skins?.result?.home || config.public.skins.home
  const pages = ((config.skinSitemaps as Record<string, (string | SitemapPage)[]>)[home] || []).map((page) =>
    typeof page === "string" ? { path: page } : page,
  )
  return { source: source.result, pages }
}

const escapeXml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)

// NUXT_PUBLIC_DOMAIN과 하위 경로 설정을 합친 사이트 주소. 도메인이 잘못되어 있으면 빈 값이다.
export const siteOrigin = (domain: string, baseURL: string) => {
  try {
    return new URL(domain).origin + baseURL.replace(/\/$/, "")
  } catch {
    return ""
  }
}

export const buildSitemap = (origin: string, source: SitemapSource, pages: string[] = []) => {
  const newest = Math.max(0, ...source.posts.map((post) => post.modified))
  const entries: [string, number][] = [
    ["/", newest],
    ...pages.map((path): [string, number] => [path, 0]),
    ...(source.pages ?? []).map((page): [string, number] => [`/page/${page.slug}`, page.modified]),
    ...source.boards.map((board): [string, number] => [`/board/${encodeURIComponent(board.id)}/page/1`, board.modified]),
    ...source.items.map((item): [string, number] => [`/item/${encodeURIComponent(item.slug)}`, item.modified]),
    ...source.posts.map((post): [string, number] => [`/board/${encodeURIComponent(post.boardId)}/${post.uid}`, post.modified]),
  ]
  const urls = entries.map(([path, modified]) => {
    const lastmod = modified > 0 ? `<lastmod>${new Date(modified).toISOString()}</lastmod>` : ""
    return `<url><loc>${escapeXml(origin + path)}</loc>${lastmod}</url>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`
}
