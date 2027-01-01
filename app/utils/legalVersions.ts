export type LegalKind = "terms" | "privacy"
/** minor는 알리기만 하고, major는 글을 쓸 때 한 번 다시 동의를 받는다. */
export type LegalChange = "minor" | "major"
export type LegalSchedule = Partial<Record<LegalKind, Record<string, string>>>
export interface LegalSettings {
  installed: string
  schedule: LegalSchedule
}
export interface LegalVersion {
  /** 문서 날짜. 어느 사이트에서나 같다. */
  version: string
  /** 이 사이트의 시행일. 아직 정하지 않았으면 빈 값이다. */
  effective: string
  change: LegalChange
  notice?: { ko: string; en: string }
}

// 본문은 크므로 약관 화면에서만 불러오고, 알림에 필요한 날짜와 변경의 크기만 여기 둔다. 새 문서를 맨 앞에 더한다.
// notice는 안내 카드에 보여 줄 한 문장이다.
export const legalVersions: Record<LegalKind, { version: string; change: LegalChange; notice?: { ko: string; en: string } }[]> = {
  terms: [
    {
      version: "2026-12-28",
      change: "minor",
      notice: {
        ko: "소식 메일은 받겠다고 한 분께만 보내고, 동의한 기록을 프로필에서 볼 수 있어요.",
        en: "Newsletters go only to members who ask for them, and your profile shows what you agreed to.",
      },
    },
    { version: "2026-12-25", change: "minor" },
    { version: "2026-11-09", change: "minor" },
    { version: "2026-08-21", change: "minor" },
  ],
  privacy: [
    {
      version: "2027-01-02",
      change: "minor",
      notice: {
        ko: "회원 그룹에 기록하는 것과 익명 게시판에서 저장하지 않는 것을 적었어요.",
        en: "We explain what member groups record and what anonymous boards do not store.",
      },
    },
    {
      version: "2027-01-01",
      change: "minor",
      notice: {
        ko: "연락받을 메일과 소식 받기, 글 수정 기록, 접속 주소 막기를 어떻게 다루는지 적었어요.",
        en: "We explain how we handle contact emails, newsletters, edit history, and blocked network addresses.",
      },
    },
    {
      version: "2026-12-28",
      change: "minor",
      notice: {
        ko: "연락받을 메일과 소식 받기 정보를 어떻게 쓰는지 적었어요.",
        en: "We explain how we use your contact email and newsletter choice.",
      },
    },
    { version: "2026-12-25", change: "minor" },
    { version: "2026-11-12", change: "minor" },
    { version: "2026-11-11", change: "minor" },
    { version: "2026-11-10", change: "minor" },
    { version: "2026-11-09", change: "minor" },
    { version: "2026-09-06", change: "minor" },
  ],
}

/** 연락받을 메일과 소식 받기를 적은 개인정보처리방침. 이 문서를 시행한 뒤에만 그 정보를 받는다. */
export const MAIL_POLICY_VERSION = "2026-12-28"

// 시행일을 사이트마다 정하기 전에 나온 마지막 문서. 여기까지는 문서 날짜가 곧 시행일이다.
const LAST_UNSCHEDULED = "2026-12-25"

export const kstDate = (time = Date.now()) => new Date(time + 9 * 60 * 60 * 1000).toISOString().slice(0, 10)

/**
 * 이 사이트에서 지금 시행 중인 문서, 시행을 앞둔 문서, 시행일을 아직 정하지 않은 문서를 가린다.
 * 새로 설치한 사이트에는 알릴 회원이 없으므로 설치한 날까지 나온 문서를 바로 시행한다.
 */
export const resolveLegal = (kind: LegalKind, settings: LegalSettings, today = kstDate()) => {
  const base = settings.installed > LAST_UNSCHEDULED ? settings.installed : LAST_UNSCHEDULED
  const versions: LegalVersion[] = legalVersions[kind].map((item) => ({
    ...item,
    effective: settings.schedule[kind]?.[item.version] || (item.version <= base ? item.version : ""),
  }))
  const current = versions.find((item) => item.effective && item.effective <= today) ?? versions[versions.length - 1]!
  const newer = versions.filter((item) => item.version > current.version)
  return {
    versions,
    current,
    upcoming: newer.find((item) => item.effective),
    draft: newer.find((item) => !item.effective),
  }
}

export const parseLegalSchedule = (raw: string | undefined): LegalSchedule => {
  try {
    const value = JSON.parse(raw || "{}")
    return value && typeof value === "object" ? value : {}
  } catch {
    return {}
  }
}

/** 회원이 약관에 새로 동의해야 하는지. 동의한 문서 뒤에 중요한 변경이 시행됐을 때만 그렇다. */
export const needsTermsAgreement = (agreed: string, newMember: boolean, current: LegalVersion) => {
  if (!agreed) {
    if (newMember) return true
    agreed = LAST_UNSCHEDULED
  }
  return legalVersions.terms.some((item) => item.change === "major" && item.version > agreed && item.version <= current.version)
}
