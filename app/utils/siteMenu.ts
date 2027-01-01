import { recoverChars } from "~/composables/useUtils"
import type { HomeSidebarGroupResult } from "~/types/home"
import type { MemberBoard } from "~/types/memberGroup"
import type { SiteMenu, SiteMenuLink, SitePopup } from "~/types/site"

export const ADDED_LINK = "link:"
export type MenuLink = { key: string; label: string; to: string }

const parse = (raw: string): unknown => {
  try {
    return JSON.parse(raw || "null")
  } catch {
    return null
  }
}

export const parseSiteMenu = (raw: string): SiteMenu => {
  const value = parse(raw) as Partial<SiteMenu> | null
  return { groups: value?.groups ?? [], links: value?.links ?? [] }
}

// 정한 순서대로 놓고, 순서를 정하지 않은 것은 원래 순서로 뒤에 둔다.
const inOrder = <T>(items: T[], order: string[], keyOf: (item: T) => string) => {
  const place = new Map(order.map((key, index) => [key, index]))
  const at = (item: T) => place.get(keyOf(item)) ?? order.length
  return [...items].sort((a, b) => at(a) - at(b))
}

/** 한 칸 옮긴 새 목록 */
export const moved = <T>(items: T[], index: number, step: -1 | 1) => {
  const next = [...items]
  const [item] = next.splice(index, 1)
  if (item !== undefined) next.splice(index + step, 0, item)
  return next
}

/** 사이트 안의 주소이거나 http(s) 주소인지. 서버의 validMenuUrl과 같은 규칙이다. */
export const isMenuUrl = (url: string) => {
  if (!url || url.length > 500 || /[\\\s]/.test(url)) return false
  if (url.startsWith("/")) return !url.startsWith("//")
  try {
    const parsed = new URL(url)
    return /^https?:$/.test(parsed.protocol) && !!parsed.host && !parsed.username
  } catch {
    return false
  }
}

/** 저장하는 사람에게 보이지 않아 빠진 게시판의 설정을 되살린다. */
export const keepUnseen = (next: SiteMenu, saved: SiteMenu): SiteMenu => {
  const seen = new Set(next.groups.flatMap((group) => group.boards.map((board) => board.id)))
  const lost = (id: string) => saved.groups.find((group) => group.id === id)?.boards.filter((board) => !seen.has(board.id)) ?? []
  const known = new Set(next.groups.map((group) => group.id))
  return {
    ...next,
    groups: [
      ...next.groups.map((group) => ({ ...group, boards: [...group.boards, ...lost(group.id)] })),
      ...saved.groups.filter((group) => !known.has(group.id)).map((group) => ({ ...group, boards: lost(group.id) })),
    ],
  }
}

/** 회원 그룹에만 연 게시판을 저마다의 그룹 맨 아래에 더한다. 들어갈 수 있는 회원에게만 넘어온다. */
export const withMemberBoards = (source: HomeSidebarGroupResult[], boards: MemberBoard[]): HomeSidebarGroupResult[] => {
  if (!boards.length) return source
  const groups = source.map((group) => ({ ...group, boards: [...group.boards] }))
  for (const { group, ...board } of boards) {
    let found = groups.find((item) => item.group === group)
    if (!found) groups.push((found = { group, boards: [] }))
    if (!found.boards.some((item) => item.id === board.id)) found.boards.push(board)
  }
  return groups
}

/** 게시판 메뉴 전체. 숨긴 게시판도 표시해서 함께 준다. */
export const orderGroups = (source: HomeSidebarGroupResult[], menu: SiteMenu) => {
  // 게시판을 다른 그룹으로 옮겨도 숨긴 것이 갑자기 보이지 않게, 그룹과 관계없이 찾는다.
  const hidden = new Set(menu.groups.flatMap((group) => group.boards.filter((board) => board.hidden).map((board) => board.id)))
  return inOrder(source, menu.groups.map((group) => group.id), (group) => group.group).map((group) => {
    const saved = menu.groups.find((item) => item.id === group.group)
    return {
      id: group.group,
      label: saved?.label ?? "",
      boards: inOrder(group.boards, saved?.boards.map((board) => board.id) ?? [], (board) => board.id).map((board) => ({ ...board, hidden: hidden.has(board.id) })),
    }
  })
}

export const arrangeGroups = (source: HomeSidebarGroupResult[], menu: SiteMenu): HomeSidebarGroupResult[] =>
  menu.groups.length
    ? orderGroups(source, menu)
        .map(({ id, label, boards }) => ({
          group: label || id,
          boards: boards.filter((board) => !board.hidden).map(({ id, type, name, info }) => ({ id, type, name, info })),
        }))
        .filter((group) => group.boards.length)
    : source

/** 게시판이 아닌 메뉴 전체. name은 NUBO나 스킨이 정한 원래 이름이다. */
export const orderLinks = (source: MenuLink[], menu: SiteMenu): (SiteMenuLink & { name: string })[] => {
  const builtIn = source.map((link) => {
    const saved = menu.links.find((item) => item.key === link.key)
    return { key: link.key, label: saved?.label ?? "", url: link.to, hidden: saved?.hidden ?? false, name: link.label }
  })
  const added = menu.links.filter((link) => link.key.startsWith(ADDED_LINK)).map((link) => ({ ...link, name: "" }))
  return inOrder([...builtIn, ...added], menu.links.map((link) => link.key), (link) => link.key)
}

export const arrangeLinks = (source: MenuLink[], menu: SiteMenu): MenuLink[] =>
  orderLinks(source, menu)
    .filter((link) => !link.hidden)
    .map((link) => ({ key: link.key, label: recoverChars(link.label) || link.name, to: link.url }))

export const parseSitePopups = (raw: string): SitePopup[] => {
  const value = parse(raw)
  return Array.isArray(value) ? value : []
}

/** 지금 보여 줄 공지 창 하나. skipped는 이번에 닫았거나 오늘 그만 보기로 한 창이다. */
export const pickPopup = (popups: SitePopup[], path: string, now: number, skipped: number[]) =>
  popups.find(
    (popup) => popup.starts <= now && (!popup.ends || popup.ends > now) && (!popup.homeOnly || path === "/") && !skipped.includes(popup.uid),
  )

/** 제목(h2, h3)마다 접었다 펼 수 있게 나눈다. 이미 정제한 HTML만 넣는다. */
export const foldSections = (html: string) => {
  const parts = html.split(/<h([23])(?:\s[^>]*)?>([\s\S]*?)<\/h\1>/)
  const sections: { title: string; body: string }[] = []
  for (let index = 1; index < parts.length; index += 3) {
    sections.push({ title: recoverChars((parts[index + 1] ?? "").replace(/<[^>]+>/g, "")).trim(), body: parts[index + 2] ?? "" })
  }
  return { intro: parts[0] ?? "", sections: sections.filter((section) => section.title || section.body.trim()) }
}
