import { type LegalKind, MAIL_POLICY_VERSION, parseLegalSchedule, resolveLegal } from "~/utils/legalVersions"

/** 모든 화면이 읽는 약관 시행일과 소식 메일 안내. 스킨 설정과 함께 한 번에 받는다. */
export const useSiteNotices = () => {
  const values = useState("site-notices", () => ({ legalInstalled: "", legalSchedule: "", newsletterIntro: "", siteMenu: "", sitePopups: "" }))
  const settings = computed(() => ({
    installed: values.value.legalInstalled,
    schedule: parseLegalSchedule(values.value.legalSchedule),
  }))
  const legal = (kind: LegalKind) => resolveLegal(kind, settings.value)
  // 연락받을 메일과 소식 받기를 적은 방침을 시행한 뒤에만 그 정보를 받는다.
  const mailReady = computed(() => legal("privacy").current.version >= MAIL_POLICY_VERSION)
  return {
    values,
    settings,
    legal,
    mailReady,
    /** 소식 메일을 켠 사이트에서만 값이 있다. */
    newsletterIntro: computed(() => (mailReady.value ? values.value.newsletterIntro : "")),
  }
}
