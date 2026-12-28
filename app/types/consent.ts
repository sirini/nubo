/** terms_seen은 약관이 바뀐다는 안내를 확인한 것이며 동의가 아니다. privacy도 확인을 뜻한다. */
export type ConsentKind = "terms" | "terms_seen" | "privacy" | "age14" | "newsletter"
export type ConsentSource = "signup" | "welcome" | "notice" | "card" | "profile" | "write" | "mail"

export interface ConsentItem {
  kind: ConsentKind
  version?: string
  granted: boolean
}
export interface ConsentRecord {
  kind: ConsentKind
  version: string
  granted: boolean
  source: ConsentSource
  wording: string
  created: number
}
export interface ConsentState {
  latest: Partial<Record<ConsentKind, ConsentRecord>>
  newMember: boolean
  loginEmail: string
  contactEmail: string
  blocked: string
  history: ConsentRecord[]
}
export interface SignupConsent {
  termsVersion: string
  privacyVersion: string
  age14: boolean
  /** 소식 메일을 켜지 않은 사이트에서는 묻지 않는다. */
  newsletter?: boolean
}
export interface ConsentAnswers {
  terms: boolean
  age14: boolean
  newsletter: boolean
}
export interface NewsletterTokenState {
  granted: boolean
  enabled: boolean
}
export interface AdminNoticeSettings {
  newsletterEnabled: boolean
  newsletterIntro: string
  appleRelayReady: boolean
  schedule: import("~/utils/legalVersions").LegalSchedule
  installed: string
  subscribers: number
  blocked: number
  suppressionError: string
}
