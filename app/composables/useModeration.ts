import type { AdminUserModeration } from "~/types/admin"
import type { Resp } from "~/types/common"
import type { MyRestrictionResult, ReportResolution, SanctionCreateParam } from "~/types/moderation"

export const useModeration = () => {
  const { reqGet, reqPost, reqPatch, reqPut } = useApi()
  return {
    loadMyRestriction: () => reqGet<Resp<MyRestrictionResult>>("/auth/user/restriction", {}),

    // 관리 화면
    loadUserModeration: (userUid: number) =>
      reqGet<Resp<AdminUserModeration>>("/admin/report/user", { userUid }),
    addSanction: (param: SanctionCreateParam) =>
      reqPost<Resp<null>>("/admin/report/sanction", param),
    revokeSanction: (sanctionUid: number) =>
      reqPatch<Resp<null>>("/admin/report/sanction/revoke", { sanctionUid }),
    resolveReport: (reportUid: number, response: string, resolution: ReportResolution) =>
      reqPut<Resp<null>>("/admin/report/resolve", { reportUid, response, resolution }),
  }
}
