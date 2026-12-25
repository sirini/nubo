import type { MessageKey } from "~/locales"

export const sanctionScopeKeys = [
  "restriction.scope0",
  "restriction.scope1",
  "restriction.scope2",
  "restriction.scope3",
] as const satisfies readonly MessageKey[]

export const reportReasonKeys = [
  "report.reason0",
  "report.reason1",
  "report.reason2",
  "report.reason3",
  "report.reason4",
  "report.reason5",
  "report.reason6",
  "report.reason7",
] as const satisfies readonly MessageKey[]

export const resolutionKeys = [
  "moderation.resolution0",
  "moderation.resolution1",
  "moderation.resolution2",
  "moderation.resolution3",
  "moderation.resolution4",
] as const satisfies readonly MessageKey[]
