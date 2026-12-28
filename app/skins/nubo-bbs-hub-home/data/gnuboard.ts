import type { MessageKey } from "~/locales"

// docs/GNUBOARD5_IMPORT.md와 같은 명령이다. 두 곳이 같은지 테스트가 확인한다.
export const GNUBOARD_STEPS: { text: MessageKey; code: string }[] = [
  { text: "bbsHub.g5Check", code: "NUBO_ENV_FILE=.env.goapi ./bin/goapi import-gnuboard5 /var/www/gnuboard5 --check" },
  { text: "bbsHub.g5Run", code: "NUBO_ENV_FILE=.env.goapi ./bin/goapi import-gnuboard5 /var/www/gnuboard5" },
]
export const GNUBOARD_CONTACT = "admin@nubohub.org"
