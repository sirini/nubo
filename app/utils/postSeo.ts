import type { PageSeo } from "~/composables/usePageSeo"
import { summarizeHtml } from "~/composables/usePageSeo"
import { getPreviewImage, recoverChars } from "~/composables/useUtils"
import { BOARD, STATUS, type BoardListResult, type BoardViewResult } from "~/types/board"

// 로그인하지 않은 방문자가 볼 수 있는 글만 검색 엔진과 링크 미리보기에 내용을 알린다.
export const postSeo = (view: BoardViewResult, postUid: number): PageSeo | null => {
  const { config, images, post } = view
  const isPublic = post.status === STATUS.NORMAL || post.status === STATUS.NOTICE
  if (post.uid < 1 || post.uid !== postUid || !isPublic) return null
  if (config.level.view > 0 || config.level.list > 0 || config.point.view < 0) return null
  return {
    title: recoverChars(post.title),
    description: recoverChars(post.summary ?? "") || summarizeHtml(post.content) || summarizeHtml(post.deal?.previewDescription ?? ""),
    image:
      (images[0] ? getPreviewImage(images[0].thumbnail.large) : "") ||
      post.cover ||
      post.deal?.previewImage ||
      "",
    path: `/board/${encodeURIComponent(config.id)}/${post.uid}`,
    type: "article",
    article: {
      schema: config.type === BOARD.BLOG || config.type === BOARD.WEBZINE ? "Article" : "DiscussionForumPosting",
      author: recoverChars(post.writer.name),
      published: post.submitted,
      modified: post.modified,
      comments: post.comment,
      likes: post.like,
      tags: view.tags.map((tag) => recoverChars(tag.name)),
    },
    parents: [{ name: recoverChars(config.name), path: `/board/${encodeURIComponent(config.id)}/page/1` }],
  }
}

// 누구나 볼 수 있는 게시판의 목록 화면. 검색 조건이 붙은 주소는 첫 목록 주소로 모은다.
export const boardSeo = ({ config }: BoardListResult, boardId: string, page: number, goapiBase: string): PageSeo | null => {
  if (config.uid < 1 || config.id !== boardId || config.level.list > 0) return null
  return {
    title: recoverChars(config.name),
    description: summarizeHtml(config.info),
    image: "",
    path: `/board/${encodeURIComponent(config.id)}/page/${Math.max(page, 1)}`,
    type: "website",
    feed: `/${goapiBase}/rss/${encodeURIComponent(config.id)}`,
  }
}
