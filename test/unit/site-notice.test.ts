import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import type { ConsentRecord } from "../../app/types/consent"
import { kstDate, legalVersions, needsTermsAgreement, parseLegalSchedule, resolveLegal } from "../../app/utils/legalVersions"
import { canAskNewsletter, noticeAllowed, pickPolicyNotice, publicLegalVersions, seenByMember } from "../../app/utils/siteNotice"

const NEW = "2026-12-28"
const existing = { installed: "", schedule: {} }
const legalOn = (schedule: object, today: string) => {
  const settings = { installed: "", schedule }
  return { terms: resolveLegal("terms", settings, today), privacy: resolveLegal("privacy", settings, today) }
}
const both = { terms: { [NEW]: "2027-01-08" }, privacy: { [NEW]: "2027-01-08" } }

describe("policy versions", () => {
  it("keeps the registry in step with the documents", () => {
    for (const kind of ["terms", "privacy"] as const) {
      const versions = legalVersions[kind].map((item) => item.version)
      expect(versions).toEqual([...versions].sort().reverse())
      for (const file of [`${kind}.json`, `${kind}.en.json`]) {
        expect(JSON.parse(readFileSync(`app/data/legal/${file}`, "utf8")).effective).toBe(versions[0])
      }
      expect(JSON.parse(readFileSync(`app/data/legal/archive/${kind}-${versions[1]}.json`, "utf8")).effective).toBe(versions[1])
    }
  })

  it("does not apply a new document until the site sets a date", () => {
    const state = resolveLegal("terms", existing, "2027-06-01")
    expect(state.current.version).toBe("2026-12-25")
    expect(state.draft?.version).toBe(NEW)
    expect(state.upcoming).toBeUndefined()
  })

  it("switches on the effective date", () => {
    const before = legalOn(both, "2027-01-07").privacy
    expect([before.current.version, before.upcoming?.effective, before.draft?.version]).toEqual(["2026-12-25", "2027-01-08", legalVersions.privacy[0]!.version])
    const after = legalOn(both, "2027-01-08").privacy
    expect([after.current.version, after.current.effective, after.upcoming]).toEqual([NEW, "2027-01-08", undefined])
  })

  it("shows the newest scheduled document while an older one waits for its date", () => {
    const schedule = { privacy: { [NEW]: "2027-01-06", "2027-01-01": "2027-01-10" } }
    const waiting = legalOn(schedule, "2027-01-07").privacy
    expect([waiting.current.version, waiting.upcoming?.version]).toEqual([NEW, "2027-01-01"])
    expect(legalOn(schedule, "2027-01-10").privacy.current.version).toBe("2027-01-01")
  })

  it("applies bundled documents at once on a new site", () => {
    expect(resolveLegal("terms", { installed: "2027-02-01", schedule: {} }, "2027-02-01").current.version).toBe(NEW)
  })

  it("uses the Korean date and survives a broken schedule", () => {
    expect(kstDate(Date.parse("2027-01-07T15:00:00Z"))).toBe("2027-01-08")
    expect(parseLegalSchedule("{broken")).toEqual({})
    expect(parseLegalSchedule(undefined)).toEqual({})
  })

  it("asks only new members and never existing members after minor changes", () => {
    const current = legalOn(both, "2027-01-08").terms.current
    expect(needsTermsAgreement("", true, current)).toBe(true)
    expect(needsTermsAgreement("", false, current)).toBe(false)
    expect(needsTermsAgreement("2026-12-25", false, current)).toBe(false)
  })
})

describe("site notice", () => {
  it("announces scheduled changes until they were seen or 30 days passed", () => {
    expect(pickPolicyNotice(legalOn({}, "2027-01-02"), {}, {}, "2027-01-02")).toBeNull()
    const upcoming = pickPolicyNotice(legalOn(both, "2027-01-02"), both, {}, "2027-01-02")
    expect(upcoming).toMatchObject({ effective: "2027-01-08", started: false })
    expect(upcoming?.documents.map((item) => item.kind)).toEqual(["terms", "privacy"])
    expect(pickPolicyNotice(legalOn(both, "2027-01-10"), both, { terms: NEW }, "2027-01-10")).toMatchObject({ started: true, documents: [{ kind: "privacy" }] })
    expect(pickPolicyNotice(legalOn(both, "2027-01-10"), both, { terms: NEW, privacy: NEW }, "2027-01-10")).toBeNull()
    expect(pickPolicyNotice(legalOn(both, "2027-02-08"), both, {}, "2027-02-08")).toBeNull()
  })

  it("gives each document its own date when the dates differ", () => {
    const schedule = { terms: { [NEW]: "2027-01-06" }, privacy: { [NEW]: "2027-01-10" } }
    const dates = (today: string) => pickPolicyNotice(legalOn(schedule, today), schedule, {}, today)
    expect(dates("2027-01-02")).toMatchObject({ effective: "", started: false, documents: [{ effective: "2027-01-06", started: false }, { effective: "2027-01-10", started: false }] })
    expect(dates("2027-01-07")).toMatchObject({ started: false, documents: [{ started: true }, { started: false }] })
    expect(dates("2027-01-10")).toMatchObject({ effective: "", started: true })
  })

  it("treats an agreement as having seen the document", () => {
    const record = (version: string) => ({ version, granted: true }) as ConsentRecord
    expect(seenByMember({ terms: record(NEW) }).terms).toBe(NEW)
    expect(seenByMember({ terms: record("2026-12-25"), terms_seen: record(NEW) }).terms).toBe(NEW)
  })

  it("asks about the newsletter again only after a declined invitation gets old", () => {
    const now = Date.parse("2027-07-10")
    const record = (granted: boolean, source: ConsentRecord["source"], created: string) =>
      ({ granted, source, created: Date.parse(created) }) as ConsentRecord
    expect(canAskNewsletter(undefined, now)).toBe(true)
    expect(canAskNewsletter(record(true, "card", "2026-01-01"), now)).toBe(false)
    expect(canAskNewsletter(record(false, "card", "2027-03-01"), now)).toBe(false)
    expect(canAskNewsletter(record(false, "card", "2027-01-01"), now)).toBe(true)
    expect(canAskNewsletter(record(false, "profile", "2020-01-01"), now)).toBe(false)
    expect(canAskNewsletter(record(false, "mail", "2020-01-01"), now)).toBe(false)
  })

  it("stays away from writing, signing in and the documents themselves", () => {
    for (const path of ["/admin/mail", "/auth/login", "/terms", "/board/free/write", "/board/free/12/edit", "/newsletter"]) expect(noticeAllowed(path)).toBe(false)
    for (const path of ["/", "/board/free", "/board/free/12", "/user/3"]) expect(noticeAllowed(path)).toBe(true)
  })
})

describe("policy versions for the mobile apps", () => {
  const settings = { installed: "", schedule: both }

  it("announces the scheduled documents while the current ones stay in force", () => {
    const before = publicLegalVersions(settings, "소식을 보내 드려요", "2027-01-02")
    expect(before.terms).toMatchObject({ current: "2026-12-25", reagree: "", announcement: { version: NEW, effective: "2027-01-08", started: false, change: "minor" } })
    expect(before.terms.announcement?.notice.ko).toBeTruthy()
    // 새 방침을 시행하기 전에는 메일 정보를 묻지 않는다.
    expect([before.mailReady, before.newsletterIntro]).toEqual([false, ""])
  })

  it("opens the mail questions once the new privacy policy is in force", () => {
    const after = publicLegalVersions(settings, "소식을 보내 드려요", "2027-01-08")
    expect(after.privacy).toMatchObject({ current: NEW, announcement: { started: true } })
    expect([after.mailReady, after.newsletterIntro]).toEqual([true, "소식을 보내 드려요"])
    expect(publicLegalVersions(settings, "", "2027-02-08").privacy.announcement).toBeNull()
  })

  it("stays quiet when the site has not scheduled anything", () => {
    const status = publicLegalVersions(existing, "", "2027-01-02")
    expect([status.terms.current, status.terms.announcement, status.privacy.announcement]).toEqual(["2026-12-25", null, null])
  })
})
