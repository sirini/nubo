import type { SiteInfo } from "../../app/utils/siteSeo"
import type { SitemapPage, SitemapSource } from "./sitemap"

const RECENT_PER_BOARD = 5

// 회원이 쓴 제목이 마크다운의 제목이나 링크로 읽히지 않게 한 줄로 만들고 기호를 바꾼다.
const plain = (value: string) =>
  value.replaceAll("&amp;", "&").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replace(/&quot;|&#34;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").replace(/[[\]<>`]/g, "").trim()

// AI 검색과 도우미가 사이트를 이해하도록 돕는 안내문(llmstxt.org 형식). 사이트맵처럼 공개된 내용만 담는다.
export const buildLlmsText = (
  origin: string,
  site: SiteInfo,
  about: string,
  source: SitemapSource,
  pages: SitemapPage[],
  rssBase: string,
) => {
  const link = (name: string, path: string, note = "") => `- [${plain(name)}](${origin}${path})${plain(note) ? `: ${plain(note)}` : ""}`
  const board = (id: string) => `/board/${encodeURIComponent(id)}`
  const section = (title: string, lines: string[]) => (lines.length ? ["", `## ${title}`, "", ...lines] : [])

  return [
    `# ${plain(site.title)}`,
    ...(site.description || site.tagline ? ["", `> ${plain(site.description || site.tagline)}`] : []),
    ...(about ? ["", about.trim().replace(/^#+\s*/gm, "")] : []),
    ...section("주요 화면", [
      ...pages.filter((page) => page.title).map((page) => link(page.title!, page.path, page.text)),
      ...(source.pages ?? []).map((page) => link(page.name, `/page/${page.slug}`)),
    ]),
    ...section(
      "게시판",
      source.boards.map((entry) => link(entry.name || entry.id, `${board(entry.id)}/page/1`, `${entry.info || ""} (RSS ${rssBase}/${encodeURIComponent(entry.id)})`)),
    ),
    ...section("아이템", source.items.length ? [link("전체 아이템", "/item", "제품별로 모은 회원 의견, 구매 정보, 중고 거래")] : []),
    ...source.boards.flatMap((entry) =>
      section(
        `최근 글: ${plain(entry.name || entry.id)}`,
        source.posts
          .filter((post) => post.boardId === entry.id && post.title)
          .slice(0, RECENT_PER_BOARD)
          .map((post) => link(post.title!, `${board(entry.id)}/${post.uid}`, post.modified > 0 ? new Date(post.modified).toISOString().slice(0, 10) : "")),
      ),
    ),
    "",
    `전체 주소는 ${origin}/sitemap.xml 에 있습니다.`,
    "",
  ].join("\n")
}
