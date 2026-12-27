import type { Resp } from "~/types/common"
import type {
  Item,
  ItemKind,
  ItemListParam,
  ItemListResult,
  ItemPostList,
  ItemRequestParam,
  ItemReview,
  ItemReviewInput,
  ItemReviewListParam,
  ItemReviewListResult,
  ItemSaveParam,
  ItemSection,
  ItemViewResult,
} from "~/types/item"

export const useItem = () => {
  const config = useRuntimeConfig()
  const { reqGet, reqPost } = useApi()
  const requestFetch = useSsrFetch()
  const remove = (url: string, uid: number) =>
    $fetch<Resp<null>>(url, { baseURL: config.public.apiBase, method: "DELETE", body: { uid } })

  return {
    loadKinds: () => requestFetch<Resp<ItemKind[]>>("/item/kinds", { baseURL: config.public.apiBase }),
    loadItems: (param: ItemListParam) => reqGet<Resp<ItemListResult>>("/item/list", param),
    loadItem: (slug: string) => reqGet<Resp<ItemViewResult>>("/item/view", { slug }),
    loadItemPosts: (itemUid: number, section: ItemSection, sinceUid = 0, bunch = 12) =>
      reqGet<Resp<ItemPostList>>("/item/posts", { itemUid, section, sinceUid, bunch }),
    loadReviews: (param: ItemReviewListParam) =>
      reqGet<Resp<ItemReviewListResult>>("/item/reviews", param),
    loadOwnReview: (itemUid: number) => reqGet<Resp<ItemReview | null>>("/item/review", { itemUid }),
    saveReview: (itemUid: number, review: ItemReviewInput) =>
      $fetch<Resp<ItemReview>>("/item/review", {
        baseURL: config.public.apiBase,
        method: "PUT",
        body: { itemUid, ...review },
      }),
    removeReview: (uid: number) => remove("/item/review", uid),
    requestItem: (param: ItemRequestParam) => reqPost<Resp<Item>>("/item/request", param),

    // 관리 화면
    loadAdminKinds: () => reqGet<Resp<ItemKind[]>>("/admin/item/kinds", {}),
    loadSetting: () => reqGet<Resp<{ enabled: boolean }>>("/admin/item/setting", {}),
    saveSetting: (enabled: boolean) =>
      $fetch<Resp<{ enabled: boolean }>>("/admin/item/setting", {
        baseURL: config.public.apiBase,
        method: "PUT",
        body: { enabled },
      }),
    loadAdminItems: (param: ItemListParam) =>
      reqGet<Resp<ItemListResult>>("/admin/item/list", param),
    saveItem: (param: ItemSaveParam) => reqPost<Resp<Item>>("/admin/item/save", param),
    mergeItem: (fromUid: number, toUid: number) =>
      reqPost<Resp<null>>("/admin/item/merge", { fromUid, toUid }),
    removeItem: (uid: number) => remove("/admin/item/remove", uid),
    saveKind: (kind: Omit<ItemKind, "itemCount">) =>
      reqPost<Resp<null>>("/admin/item/kind", kind),
    removeKind: (uid: number) => remove("/admin/item/kind", uid),
  }
}
