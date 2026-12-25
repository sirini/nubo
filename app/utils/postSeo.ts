import type { PageSeo } from "~/composables/usePageSeo"
import { summarizeHtml } from "~/composables/usePageSeo"
import { getPreviewImage, recoverChars } from "~/composables/useUtils"
import { STATUS, type BoardViewResult } from "~/types/board"

// 로그인하지 않은 방문자가 볼 수 있는 글만 검색 엔진과 링크 미리보기에 내용을 알린다.
export const postSeo = (view: BoardViewResult, postUid: number): PageSeo | null => {
  const { config, images, post } = view
  const isPublic = post.status === STATUS.NORMAL || post.status === STATUS.NOTICE
  if (post.uid < 1 || post.uid !== postUid || !isPublic) return null
  if (config.level.view > 0 || config.level.list > 0 || config.point.view < 0) return null
  return {
    title: recoverChars(post.title),
    description: summarizeHtml(post.content) || summarizeHtml(post.deal?.previewDescription ?? ""),
    image:
      (images[0] ? getPreviewImage(images[0].thumbnail.large) : "") ||
      post.cover ||
      post.deal?.previewImage ||
      "",
    path: `/board/${encodeURIComponent(config.id)}/${post.uid}`,
    type: "article",
  }
}
