import type { MessageKey } from "~/locales"
import type { BoardRule } from "~/types/boardRule"

// 글을 쓰기 전에 알려 줄 규칙. 길이와 첨부 제한은 관리자에게는 적용하지 않으므로 보여 주지 않는다.
export const boardRuleNotes = (rule: BoardRule | undefined, isAdmin: boolean): [MessageKey, Record<string, number>?][] => {
  if (!rule) return []
  const notes: [MessageKey, Record<string, number>?][] = []
  if (rule.ownOnly) notes.push(["boardRule.ownOnly"])
  else if (rule.alwaysSecret) notes.push(["boardRule.alwaysSecret"])
  if (isAdmin) return notes
  if (rule.minLength && rule.maxLength) notes.push(["boardRule.length", { min: rule.minLength, max: rule.maxLength }])
  else if (rule.minLength) notes.push(["boardRule.minLength", { min: rule.minLength }])
  else if (rule.maxLength) notes.push(["boardRule.maxLength", { max: rule.maxLength }])
  if (rule.maxFiles) notes.push(["boardRule.maxFiles", { count: rule.maxFiles }])
  if (rule.maxFileMb) notes.push(["boardRule.maxFileMb", { size: rule.maxFileMb }])
  if (rule.lockCommented) notes.push(["boardRule.lockCommented"])
  if (rule.lockDays) notes.push(["boardRule.lockDays", { days: rule.lockDays }])
  return notes
}
