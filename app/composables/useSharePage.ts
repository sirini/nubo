import { toast } from "vue-sonner"

/** 손에 쥔 기기에서는 공유 창을 열고, 아니면 주소를 복사한다. */
export const useSharePage = () => {
  const { t } = useI18n()
  const base = useRuntimeConfig().app.baseURL.replace(/\/$/, "")

  return async (path: string, title: string) => {
    const url = `${window.location.origin}${base}${path}`
    if (typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url })
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      toast.success(t("board.shareCopied"))
    } catch {
      toast.error(t("board.shareFailed"), { description: url })
    }
  }
}
