import type { MessageKey } from "~/locales"

// docs/GETTING_STARTED.md의 "Bun으로 실행하기"와 같은 명령이다. 두 곳이 같은지 테스트가 확인한다.
export const BUN_STEPS: { text: MessageKey; code: string }[] = [
  { text: "bbsHub.bunCheck", code: "grep -m1 -ow sse4_2 /proc/cpuinfo" },
  {
    text: "bbsHub.bunInstall",
    code: 'sudo apt install -y unzip\ncurl -fsSL https://bun.sh/install | bash -s "bun-v1.5.0"\nsudo install -m 755 ~/.bun/bin/bun /usr/local/bin/bun\nbun --version',
  },
  { text: "bbsHub.bunRun", code: "npm run start:bun" },
]
