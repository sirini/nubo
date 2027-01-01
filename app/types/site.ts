import type { AdminMenu } from "./admin"
import type { UserBasicInfo } from "./user"

/** 소개, 자주 묻는 질문처럼 주소가 정해진 화면. 목록에서는 content가 비어 있다. */
export type SitePage = {
  uid: number
  slug: string
  title: string
  content: string
  /** 제목만 보이고, 누르면 그 아래 내용이 펼쳐진다. */
  folded: boolean
  hidden: boolean
  created: number
  modified: number
}

/** 공지 창. ends가 0이면 끄기 전까지 보인다. */
export type SitePopup = {
  uid: number
  title: string
  content: string
  starts: number
  ends: number
  enabled: boolean
  homeOnly: boolean
}

export type SiteMenuGroup = { id: string; label: string; boards: { id: string; hidden: boolean }[] }
/** key가 link:로 시작하면 운영자가 더한 것이고, 나머지는 NUBO나 스킨이 만든 메뉴다. */
export type SiteMenuLink = { key: string; label: string; url: string; hidden: boolean }
export type SiteMenu = { groups: SiteMenuGroup[]; links: SiteMenuLink[] }

/** 관리 메뉴의 일부를 맡은 회원 */
export type Staff = { user: UserBasicInfo; menus: AdminMenu[] }

/** 회원에게 맡길 수 있는 관리 메뉴. 서버의 staffRoutes와 같아야 한다. */
export const STAFF_MENUS: AdminMenu[] = ["Board", "User", "Badge", "Report", "Item", "Sticker", "Suggestion", "Site", "Logs"]
