import type { MessageKey } from "~/locales"
import {
  NOTI_CHAT_MESSAGE,
  NOTI_DEAL_CLOSED,
  NOTI_DEAL_POPULAR,
  NOTI_DEAL_REPORT,
  NOTI_KEYWORD,
  NOTI_LEAVE_COMMENT,
  NOTI_LEVEL_UP,
  NOTI_LIKE_COMMENT,
  NOTI_LIKE_POST,
  NOTI_POST_PUBLISHED,
  NOTI_PUBLISH_FAILED,
  NOTI_REMINDER,
  NOTI_REPLY_COMMENT,
  NOTI_SPOTLIGHT,
  NOTI_STICKER_REVIEWED,
  NOTI_SUGGESTION_NEW,
  NOTI_SUGGESTION_REVIEWED,
  NOTI_TRADE_CONFIRMED,
  NOTI_TRADE_PRICE,
  NOTI_TRADE_REQUEST,
  NOTI_TRADE_REVIEW,
  NOTI_TRADE_STATUS,
  type NotificationItem,
  type Noti,
} from "~/types/home"

export type NotificationPresentation = {
  action: string
  callToAction: string
  // 다른 회원이 아니라 내 활동의 결과. 보낸 사람 이름을 표시하지 않는다.
  own?: boolean
}

export const getNotificationPresentation = (
  type: Noti,
  t?: (key: MessageKey) => string,
): NotificationPresentation => {
  const tr = (key: MessageKey, fallback: string) => (t ? t(key) : fallback)
  switch (type) {
    case NOTI_LIKE_POST:
      return {
        action: tr("noti.actionLikePost", "내 게시글을 좋아합니다"),
        callToAction: tr("noti.ctaLikePost", "게시글 보기"),
      }
    case NOTI_LIKE_COMMENT:
      return {
        action: tr("noti.actionLikeComment", "내 댓글을 좋아합니다"),
        callToAction: tr("noti.ctaLikeComment", "댓글 보기"),
      }
    case NOTI_LEAVE_COMMENT:
      return {
        action: tr("noti.actionLeaveComment", "내 게시글에 댓글을 남겼습니다"),
        callToAction: tr("noti.ctaLeaveComment", "댓글 보기"),
      }
    case NOTI_REPLY_COMMENT:
      return {
        action: tr("noti.actionReplyComment", "내 댓글에 답글을 남겼습니다"),
        callToAction: tr("noti.ctaReplyComment", "답글 보기"),
      }
    case NOTI_CHAT_MESSAGE:
      return {
        action: tr("noti.actionChatMessage", "나에게 1:1 메시지를 보냈습니다"),
        callToAction: tr("noti.ctaChatMessage", "대화 열기 및 답장"),
      }
    case NOTI_TRADE_PRICE:
      return {
        action: tr("noti.actionTradePrice", "찜한 상품의 가격을 내렸습니다"),
        callToAction: tr("noti.ctaTrade", "거래 보기"),
      }
    case NOTI_TRADE_STATUS:
      return {
        action: tr("noti.actionTradeStatus", "찜한 상품의 거래 상태를 바꿨습니다"),
        callToAction: tr("noti.ctaTrade", "거래 보기"),
      }
    case NOTI_TRADE_REQUEST:
      return {
        action: tr("noti.actionTradeRequest", "거래 완료 확인을 요청했습니다"),
        callToAction: tr("noti.ctaTrade", "거래 보기"),
      }
    case NOTI_TRADE_CONFIRMED:
      return {
        action: tr("noti.actionTradeConfirmed", "거래 완료를 확인했습니다"),
        callToAction: tr("noti.ctaTrade", "거래 보기"),
      }
    case NOTI_TRADE_REVIEW:
      return {
        action: tr("noti.actionTradeReview", "거래 후기를 남겼습니다"),
        callToAction: tr("noti.ctaTrade", "거래 보기"),
      }
    case NOTI_DEAL_REPORT:
      return {
        action: tr("noti.actionDealReport", "내 구매 정보가 끝난 것 같다고 알려 주었습니다"),
        callToAction: tr("noti.ctaDealReport", "글을 열어 확인하기"),
      }
    case NOTI_DEAL_CLOSED:
      return {
        action: tr("noti.actionDealClosed", "여러 회원이 알려 주어 내 구매 글을 종료로 바꿨습니다"),
        callToAction: tr("noti.ctaDealClosed", "아직 살 수 있다면 다시 열기"),
        own: true,
      }
    case NOTI_DEAL_POPULAR:
      return {
        action: tr("noti.actionDealPopular", "내 구매 정보가 추천을 받아 포인트를 받았습니다"),
        callToAction: tr("noti.ctaLikePost", "게시글 보기"),
        own: true,
      }
    case NOTI_KEYWORD:
      return {
        action: tr("noti.actionKeyword", "관심 키워드가 들어간 글을 올렸습니다"),
        callToAction: tr("noti.ctaLikePost", "게시글 보기"),
      }
    case NOTI_LEVEL_UP:
      return {
        action: tr("noti.actionLevelUp", "레벨이 올랐습니다"),
        callToAction: tr("noti.ctaLevelUp", "새로 할 수 있는 일 보기"),
        own: true,
      }
    case NOTI_REMINDER:
      return {
        action: tr("noti.actionReminder", "다시 보기로 한 글을 볼 시간입니다"),
        callToAction: tr("noti.ctaLikePost", "게시글 보기"),
        own: true,
      }
    case NOTI_SPOTLIGHT:
      return {
        action: tr("noti.actionSpotlight", "내 글이 첫 화면에 다시 소개됐습니다"),
        callToAction: tr("noti.ctaLikePost", "게시글 보기"),
        own: true,
      }
    case NOTI_POST_PUBLISHED:
      return {
        action: tr("noti.actionPublished", "예약한 글이 올라갔습니다"),
        callToAction: tr("noti.ctaLikePost", "게시글 보기"),
        own: true,
      }
    case NOTI_PUBLISH_FAILED:
      return {
        action: tr("noti.actionPublishFailed", "예약한 글을 올리지 못했습니다"),
        callToAction: tr("noti.ctaPublishFailed", "임시 저장함에서 까닭 보기"),
        own: true,
      }
    case NOTI_STICKER_REVIEWED:
      return {
        action: tr("noti.actionStickerReviewed", "올린 이모티콘의 검토가 끝났습니다"),
        callToAction: tr("noti.ctaStickerReviewed", "결과 보기"),
        own: true,
      }
    case NOTI_SUGGESTION_NEW:
      return {
        action: tr("noti.actionSuggestionNew", "새 제안을 보냈습니다"),
        callToAction: tr("noti.ctaSuggestionNew", "제안 확인하기"),
      }
    case NOTI_SUGGESTION_REVIEWED:
      return {
        action: tr("noti.actionSuggestionReviewed", "보낸 제안을 운영자가 확인했습니다"),
        callToAction: tr("noti.ctaStickerReviewed", "결과 보기"),
        own: true,
      }
    default:
      return {
        action: tr("noti.actionDefault", "새로운 활동을 남겼습니다"),
        callToAction: tr("noti.ctaDefault", "알림 확인"),
      }
  }
}

export const getNotificationTarget = (notification: NotificationItem): string | null => {
  if (notification.type === NOTI_CHAT_MESSAGE && notification.fromUser.uid > 0) {
    return `/user/${notification.fromUser.uid}?tab=conversation#conversation`
  }

  // 거래 확인과 후기는 글이 지워진 뒤에도 처리할 수 있어야 하므로 내 거래로 보낸다.
  if (
    notification.type === NOTI_TRADE_REQUEST ||
    notification.type === NOTI_TRADE_CONFIRMED ||
    notification.type === NOTI_TRADE_REVIEW
  ) {
    return "/trade"
  }

  if (notification.type === NOTI_STICKER_REVIEWED) return "/sticker"
  if (notification.type === NOTI_SUGGESTION_NEW) return "/admin/suggestions"
  if (notification.type === NOTI_SUGGESTION_REVIEWED) return "/suggestion"
  if (notification.type === NOTI_LEVEL_UP || notification.type === NOTI_PUBLISH_FAILED) return `/user/${notification.fromUser.uid}`

  if (notification.id && notification.postUid > 0) {
    const postPath = `/board/${encodeURIComponent(notification.id)}/${notification.postUid}`
    const showsPost: Noti[] = [
      NOTI_LIKE_POST, NOTI_TRADE_PRICE, NOTI_TRADE_STATUS,
      NOTI_DEAL_REPORT, NOTI_DEAL_CLOSED, NOTI_DEAL_POPULAR, NOTI_KEYWORD, NOTI_REMINDER, NOTI_SPOTLIGHT,
      NOTI_POST_PUBLISHED,
    ]
    if (showsPost.includes(notification.type)) return postPath
    return `${postPath}#${notification.commentUid ? `comment-${notification.commentUid}` : "comments"}`
  }

  return null
}
