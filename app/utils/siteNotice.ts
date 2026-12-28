import type { ConsentRecord, ConsentState } from "~/types/consent"
import type { LegalKind, LegalSchedule, LegalVersion } from "~/utils/legalVersions"

const DAY = 24 * 60 * 60 * 1000
/** 시행한 뒤에도 한동안은 아직 보지 못한 사람에게 알린다. */
const ANNOUNCE_DAYS = 30
/** "괜찮아요"를 고른 회원에게는 이 기간 동안 다시 묻지 않는다. */
export const ASK_AGAIN_DAYS = 182

export interface PolicyNotice {
  documents: { kind: LegalKind; version: string; notice?: LegalVersion["notice"] }[]
  effective: string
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
    return [{ kind, version: item.version, effective: item.effective, notice: item.notice }]
  })
  if (!documents.length) return null
  const effective = documents.map((item) => item.effective).sort()[0]!
  return { documents: documents.map(({ kind, version, notice }) => ({ kind, version, notice })), effective, started: effective <= today }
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
