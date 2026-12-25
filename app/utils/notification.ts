import type { MessageKey } from "~/locales"
import {
  NOTI_CHAT_MESSAGE,
  NOTI_LEAVE_COMMENT,
  NOTI_LIKE_COMMENT,
  NOTI_LIKE_POST,
  NOTI_REPLY_COMMENT,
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

  if (notification.id && notification.postUid > 0) {
    const postPath = `/board/${encodeURIComponent(notification.id)}/${notification.postUid}`
    const showsPost: Noti[] = [NOTI_LIKE_POST, NOTI_TRADE_PRICE, NOTI_TRADE_STATUS]
    return showsPost.includes(notification.type) ? postPath : `${postPath}#comments`
  }

  return null
}
