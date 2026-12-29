import type { MessageKey } from "~/locales"

// 속도 비교에 쓰는 값. 잰 방법과 나머지 값은 docs/SPEED_COMPARISON.md에 있고, 두 곳이 같은지 테스트가 확인한다.
export type SpeedCase = {
  key: string
  name: MessageKey
  measure: MessageKey
  note: MessageKey
  nubo: number
  rival: number
  // 처리량은 클수록, 걸린 시간은 작을수록 좋다.
  better: "more" | "less"
}

const GNUBOARD: SpeedCase[] = [
  { key: "guest", name: "bbsHub.speedGuest", measure: "bbsHub.speedPages", note: "bbsHub.speedGuestNote", nubo: 5467, rival: 210, better: "more" },
  { key: "member", name: "bbsHub.speedMember", measure: "bbsHub.speedPages", note: "bbsHub.speedMemberNote", nubo: 268, rival: 202, better: "more" },
  { key: "gallery", name: "bbsHub.speedGallery", measure: "bbsHub.speedPages", note: "bbsHub.speedGalleryNote", nubo: 346, rival: 126, better: "more" },
  { key: "search", name: "bbsHub.speedSearch", measure: "bbsHub.speedSearches", note: "bbsHub.speedSearchNote", nubo: 60, rival: 2.2, better: "more" },
  { key: "phone", name: "bbsHub.speedPhone", measure: "bbsHub.speedPaint", note: "bbsHub.speedPhoneNote", nubo: 324, rival: 444, better: "less" },
]

const RHYMIX: SpeedCase[] = [
  { key: "guest", name: "bbsHub.speedGuest", measure: "bbsHub.speedPages", note: "bbsHub.speedRxGuestNote", nubo: 5181, rival: 86, better: "more" },
  { key: "member", name: "bbsHub.speedMember", measure: "bbsHub.speedPages", note: "bbsHub.speedRxMemberNote", nubo: 286, rival: 84, better: "more" },
  { key: "big", name: "bbsHub.speedBig", measure: "bbsHub.speedPages", note: "bbsHub.speedRxBigNote", nubo: 247, rival: 2.8, better: "more" },
  { key: "search", name: "bbsHub.speedSearch", measure: "bbsHub.speedSearches", note: "bbsHub.speedRxSearchNote", nubo: 46, rival: 21, better: "more" },
  { key: "phone", name: "bbsHub.speedPhone", measure: "bbsHub.speedPaint", note: "bbsHub.speedPhoneNote", nubo: 320, rival: 452, better: "less" },
]

export const SPEED_RIVALS: { key: string; name: MessageKey; how: MessageKey; cases: SpeedCase[] }[] = [
  { key: "gnuboard", name: "bbsHub.speedGnuboard", how: "bbsHub.speedHow", cases: GNUBOARD },
  { key: "rhymix", name: "bbsHub.speedRhymix", how: "bbsHub.speedRxHow", cases: RHYMIX },
]

// 몇 배 빠른지. 열 배가 넘으면 소수점을 버린다. 올려 적지 않는다.
export const speedRatio = (item: SpeedCase) => {
  const ratio = item.better === "more" ? item.nubo / item.rival : item.rival / item.nubo
  return ratio >= 10 ? Math.floor(ratio) : Math.floor(ratio * 10) / 10
}
