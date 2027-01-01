import type { MessageKey } from "~/locales"
import { GNUBOARD_GUIDE, RHYMIX_GUIDE, WORDPRESS_GUIDE } from "../links"

// docs/GNUBOARD5_IMPORT.md, docs/RHYMIX_IMPORT.md, docs/WORDPRESS_IMPORT.md와 같은 명령이다. 문서와 같은지 테스트가 확인한다.
export const IMPORT_CONTACT = "admin@nubohub.org"

export type ImportGuide = { key: string; name: MessageKey; lead: MessageKey; guide: string; steps: { text: MessageKey; code: string }[] }

const steps = (command: string): ImportGuide["steps"] => [
  { text: "bbsHub.importCheck", code: `NUBO_ENV_FILE=.env.goapi ./bin/goapi ${command} --check` },
  { text: "bbsHub.importRun", code: `NUBO_ENV_FILE=.env.goapi ./bin/goapi ${command}` },
]

export const IMPORT_GUIDES: ImportGuide[] = [
  { key: "gnuboard", name: "bbsHub.g5Name", lead: "bbsHub.g5Lead", guide: GNUBOARD_GUIDE, steps: steps("import-gnuboard5 /var/www/gnuboard5") },
  { key: "rhymix", name: "bbsHub.rxName", lead: "bbsHub.rxLead", guide: RHYMIX_GUIDE, steps: steps("import-rhymix /var/www/rhymix") },
  { key: "wordpress", name: "bbsHub.wpName", lead: "bbsHub.wpLead", guide: WORDPRESS_GUIDE, steps: steps("import-wordpress /var/www/wordpress") },
]
