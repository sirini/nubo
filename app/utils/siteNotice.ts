import type { ConsentRecord, ConsentState } from "~/types/consent"
import {
  kstDate,
  type LegalKind,
  type LegalSchedule,
  type LegalSettings,
  type LegalVersion,
  MAIL_POLICY_VERSION,
  needsTermsAgreement,
  resolveLegal,
} from "~/utils/legalVersions"

const DAY = 24 * 60 * 60 * 1000
/** 시행한 뒤에도 한동안은 아직 보지 못한 사람에게 알린다. */
const ANNOUNCE_DAYS = 30
/** "괜찮아요"를 고른 회원에게는 이 기간 동안 다시 묻지 않는다. */
export const ASK_AGAIN_DAYS = 182

export interface PolicyNotice {
  documents: { kind: LegalKind; version: string; effective: string; started: boolean; notice?: LegalVersion["notice"] }[]
  /** 모든 문서의 시행일이 같을 때만 있다. 다르면 문서마다 날짜를 보여 준다. */
  effective: string
  /** 알리는 문서를 모두 시행했는지 */
  started: boolean
}

type LegalState = Record<LegalKind, { current: LegalVersion; upcoming?: LegalVersion }>

/** 아직 보지 않은 약관·개인정보처리방침 변경. 관리자가 시행일을 정한 문서만 알린다. */
export const pickPolicyNotice = (
  legal: LegalState,
  schedule: LegalSchedule,
  seen: Partial<Record<LegalKind, string>>,
  today: string,
): PolicyNotice | null => {
  const earliest = new Date(Date.parse(today) - ANNOUNCE_DAYS * DAY).toISOString().slice(0, 10)
  const documents = (["terms", "privacy"] as const).flatMap((kind) => {
    const item = legal[kind].upcoming ?? legal[kind].current
    if (!schedule[kind]?.[item.version] || item.effective < earliest || (seen[kind] ?? "") >= item.version) return []
    return [{ kind, version: item.version, effective: item.effective, started: item.effective <= today, notice: item.notice }]
  })
  if (!documents.length) return null
  const { effective } = documents[0]!
  return {
    documents,
    effective: documents.every((item) => item.effective === effective) ? effective : "",
    started: documents.every((item) => item.started),
  }
}

export interface LegalAnnouncement {
  version: string
  effective: string
  started: boolean
  change: LegalVersion["change"]
  notice: { ko: string; en: string }
}
export interface LegalVersionStatus {
  /** 지금 시행 중인 문서의 날짜. 동의를 남길 때 이 값을 쓴다. */
  current: string
  /** 지금 알려야 할 변경. 이미 확인한 사람인지는 앱이 가린다. */
  announcement: LegalAnnouncement | null
}
export interface PublicLegalVersions {
  /** reagree보다 앞선 약관에 동의한 회원은 다시 동의해야 한다. 빈 값이면 그런 변경이 없다. */
  terms: LegalVersionStatus & { reagree: string }
  privacy: LegalVersionStatus
  mailReady: boolean
  newsletterIntro: string
}

/** 문서 목록을 갖고 있지 않은 모바일 앱에 주는 약관 정보. 판단 규칙은 웹 화면과 같은 함수를 쓴다. */
export const publicLegalVersions = (settings: LegalSettings, newsletterIntro: string, today = kstDate()): PublicLegalVersions => {
  const legal = { terms: resolveLegal("terms", settings, today), privacy: resolveLegal("privacy", settings, today) }
  const status = (kind: LegalKind): LegalVersionStatus => {
    const { current, upcoming } = legal[kind]
    const document = upcoming ?? current
    const announced = pickPolicyNotice(legal, settings.schedule, {}, today)?.documents.some((item) => item.kind === kind)
    return {
      current: current.version,
      announcement: announced
        ? {
            version: document.version,
            effective: document.effective,
            started: document.effective <= today,
            change: document.change,
            notice: document.notice ?? { ko: "", en: "" },
          }
        : null,
    }
  }
  const { versions, current } = legal.terms
  const major = versions.find((item) => item.change === "major" && item.version <= current.version)
  const mailReady = legal.privacy.current.version >= MAIL_POLICY_VERSION
  return {
    // 동의 기록이 없는 기존 회원에게도 묻는 변경만 알린다.
    terms: { ...status("terms"), reagree: major && needsTermsAgreement("", false, current) ? major.version : "" },
    privacy: status("privacy"),
    mailReady,
    newsletterIntro: mailReady ? newsletterIntro : "",
  }
}

/** 이 회원이 이미 확인하거나 동의한 문서 */
export const seenByMember = (latest: ConsentState["latest"]): Partial<Record<LegalKind, string>> => {
  const agreed = latest.terms?.granted ? latest.terms.version : ""
  const read = latest.terms_seen?.version ?? ""
  return { terms: agreed > read ? agreed : read, privacy: latest.privacy?.version ?? "" }
}

/** 소식 받기를 물어도 되는지. 스스로 끈 회원에게는 다시 묻지 않는다. */
export const canAskNewsletter = (record: ConsentRecord | undefined, now: number) => {
  if (!record) return true
  if (record.granted || record.source === "profile" || record.source === "mail") return false
  return now - record.created > ASK_AGAIN_DAYS * DAY
}

/** 글을 읽거나 로그인하는 일을 가리지 않도록, 안내 카드를 띄우지 않을 화면 */
export const noticeAllowed = (path: string) =>
  !/^\/(admin|auth|install|newsletter|terms|privacy|disclaimer|delete-account)(\/|$)/.test(path) && !/\/(write|edit)$/.test(path)
