import type { Resp } from "~/types/common"
import type { AdminMenu } from "~/types/admin"
import type { SiteMenu, SitePage, SitePopup, Staff } from "~/types/site"

/** 고정 화면, 공지 창, 메뉴, 운영자 관리 */
export const useSiteAdmin = () => {
  const { reqDelete, reqGet, reqPut } = useApi()
  const config = useRuntimeConfig()
  return {
    loadPages: () => reqGet<Resp<SitePage[]>>("/admin/site/pages", {}),
    loadPage: (uid: number) => reqGet<Resp<SitePage>>("/admin/site/page", { uid }),
    savePage: (page: SitePage) => reqPut<Resp<SitePage>>("/admin/site/page", page),
    removePage: (uid: number) => reqDelete<Resp<null>>("/admin/site/page", { uid }),
    loadPopups: () => reqGet<Resp<SitePopup[]>>("/admin/site/popups", {}),
    savePopups: (popups: SitePopup[]) => reqPut<Resp<SitePopup[]>>("/admin/site/popups", { popups }),
    saveMenu: (menu: SiteMenu) => reqPut<Resp<null>>("/admin/site/menu", menu),
    loadStaff: () => reqGet<Resp<Staff[]>>("/admin/staff", {}),
    saveStaff: (userUid: number, menus: AdminMenu[]) => reqPut<Resp<Staff[]>>("/admin/staff", { userUid, menus }),
    /** 회원 목록 엑셀 파일. 파일이 아니라 오류가 오면 그 까닭을 던진다. */
    downloadMembers: async () => {
      const response = await $fetch.raw<Blob>("/admin/user/export", { baseURL: config.public.apiBase, responseType: "blob" })
      const file = response._data
      if (!file || !response.headers.get("content-type")?.includes("spreadsheetml")) {
        const answer = JSON.parse((await file?.text()) || "{}") as Partial<Resp<null>>
        throw new Error(answer.error || "")
      }
      return { file, name: /filename="([^"]+)"/.exec(response.headers.get("content-disposition") ?? "")?.[1] ?? "members.xlsx" }
    },
  }
}
