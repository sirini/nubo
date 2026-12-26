export type SitemapSource = {
  boards: { id: string; modified: number }[]
  posts: { boardId: string; uid: number; modified: number }[]
  items: { slug: string; modified: number }[]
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
