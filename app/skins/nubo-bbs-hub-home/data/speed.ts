import type { MessageKey } from "~/locales"

// 속도 비교에 쓰는 값. 잰 방법과 나머지 값은 docs/SPEED_COMPARISON.md에 있고, 두 곳이 같은지 테스트가 확인한다.
export type SpeedCase = {
  key: string
  name: MessageKey
  measure: MessageKey
  note: MessageKey
  nubo: number
  gnuboard: number
  // 처리량은 클수록, 걸린 시간은 작을수록 좋다.
  better: "more" | "less"
}

export const SPEED_CASES: SpeedCase[] = [
  { key: "guest", name: "bbsHub.speedGuest", measure: "bbsHub.speedPages", note: "bbsHub.speedGuestNote", nubo: 5467, gnuboard: 210, better: "more" },
  { key: "member", name: "bbsHub.speedMember", measure: "bbsHub.speedPages", note: "bbsHub.speedMemberNote", nubo: 268, gnuboard: 202, better: "more" },
  { key: "gallery", name: "bbsHub.speedGallery", measure: "bbsHub.speedPages", note: "bbsHub.speedGalleryNote", nubo: 346, gnuboard: 126, better: "more" },
  { key: "search", name: "bbsHub.speedSearch", measure: "bbsHub.speedSearches", note: "bbsHub.speedSearchNote", nubo: 60, gnuboard: 2.2, better: "more" },
  { key: "phone", name: "bbsHub.speedPhone", measure: "bbsHub.speedPaint", note: "bbsHub.speedPhoneNote", nubo: 324, gnuboard: 444, better: "less" },
]

// 몇 배 빠른지. 열 배가 넘으면 소수점을 버린다. 올려 적지 않는다.
export const speedRatio = (item: SpeedCase) => {
  const ratio = item.better === "more" ? item.nubo / item.gnuboard : item.gnuboard / item.nubo
  return ratio >= 10 ? Math.floor(ratio) : Math.floor(ratio * 10) / 10
}
