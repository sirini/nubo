import type {
  AdminAiSettingsResult,
  AdminAiSettingsUpdateParam,
  AiAssistRequest,
  AiAssistResponse,
  AiEditorStatus,
} from "~/types/ai"
import type { Resp } from "~/types/common"

export const useAiAssist = () => {
  const { reqGet, reqPost, reqPut } = useApi()

  const getEditorAiStatus = async () => {
    return await reqGet<Resp<AiEditorStatus>>("/editor/ai/status", {})
  }

  const requestAiAssist = async (payload: AiAssistRequest) => {
    return await reqPost<Resp<AiAssistResponse>>("/editor/ai/assist", payload)
  }

  const getAdminAiSettings = async () => {
    return await reqGet<Resp<AdminAiSettingsResult>>("/admin/ai/settings", {})
  }

  const updateAdminAiSettings = async (payload: AdminAiSettingsUpdateParam) => {
    return await reqPut<Resp<AdminAiSettingsResult>>("/admin/ai/settings", payload)
  }

  return {
    getEditorAiStatus,
    requestAiAssist,
    getAdminAiSettings,
    updateAdminAiSettings,
  }
}
