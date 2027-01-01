import type { InstallLink } from "~/composables/useInstallGuide"
import { GUIDE, RELEASES, SKIN_GUIDE } from "./links"

// 머리줄의 "시작하기"에 모이는 곳. 설치 안내(Install.vue)가 있는 홈 스킨만 정할 수 있다.
const links: InstallLink[] = [
  { label: "bbsHub.startInstall", text: "bbsHub.startInstallText", to: "/install" },
  { label: "bbsHub.startMove", text: "bbsHub.startMoveText", to: "/install#move" },
  { label: "bbsHub.startGuide", text: "bbsHub.startGuideText", to: GUIDE },
  { label: "bbsHub.startSkin", text: "bbsHub.startSkinText", to: SKIN_GUIDE },
  { label: "bbsHub.startNews", text: "bbsHub.startNewsText", to: RELEASES },
]

export default links
