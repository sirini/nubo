import type { LayoutLink } from "~/providers/contexts/layout"
import type { HomeSidebarGroupResult } from "~/types/home"

export type MenuItem = { to: string; label: string; text?: string; active: boolean }
/** items가 있으면 펼치는 묶음이고, 없으면 바로 가는 메뉴다. */
export type MenuEntry = { key: string; label: string; to?: string; active: boolean; sections?: { title: string; items: MenuItem[] }[] }

// 이보다 적으면 묶지 않고 펼쳐 둔다.
const FLAT = 4

type Source = { groups: HomeSidebarGroupResult[]; links: LayoutLink[]; guides: MenuItem[]; words: { start: string; boards: string }; path: string; boardId: string; clean: (text: string) => string }

/** 머리줄 메뉴. 게시판이 많아도 시작하기, 게시판, 그 밖의 화면 몇 개로 줄인다. */
export const headerMenu = ({ groups, links, guides, words, path, boardId, clean }: Source): MenuEntry[] => {
  const sections = groups
    .filter((group) => group.boards.length)
    .map((group) => ({
      title: clean(group.group),
      items: group.boards.map((board) => ({ to: `/board/${board.id}/page/1`, label: clean(board.name), active: board.id === boardId })),
    }))
  const boards = sections.flatMap((section) => section.items)
  const start: MenuEntry[] = guides.length ? [{ key: "start", label: words.start, active: path === "/install", sections: [{ title: "", items: guides }] }] : []
  // 시작하기 안에 있는 설치 화면은 따로 보여 주지 않는다.
  const others = links
    .filter((link) => !guides.some((guide) => guide.to === link.to))
    .map((link) => ({ key: link.key, label: link.label, to: link.to, active: path.startsWith(link.to) }))
  if (boards.length + others.length <= FLAT) return [...start, ...boards.map((item) => ({ key: item.to, label: item.label, to: item.to, active: item.active })), ...others]
  return [...start, ...(boards.length ? [{ key: "boards", label: words.boards, active: boards.some((item) => item.active), sections }] : []), ...others]
}
