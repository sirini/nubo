import type { FeedItem, FeedKind, FeedList } from "~/types/feed"

export const emptyFeed = (): FeedList => ({ items: [], hasNext: false })

// 댓글이면 글에서 그 댓글로 바로 간다.
export const feedLink = (item: FeedItem, kind: FeedKind) =>
  `/board/${item.board.id}/${item.postUid}${kind === "comments" ? `#comment-${item.uid}` : ""}`
