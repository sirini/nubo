import type { MessageKey } from "~/locales"
import type { LevelPerk } from "~/types/reward"

// 레벨이 오르면 할 수 있는 일을 문장으로 바꾼다.
export const useLevelPerk = () => {
  const { t } = useI18n()
  const names: Record<string, MessageKey> = {
    affiliate: "daily.perkAffiliate",
    sticker: "daily.perkSticker",
    spotlight: "daily.perkSpotlight",
  }
  const perkName = (perk: LevelPerk) =>
    names[perk.key]
      ? t(names[perk.key]!)
      : t("daily.perkBoardWrite", { board: recoverChars(perk.boardName) })
  const perkText = (perk: LevelPerk) =>
    t("daily.perkNext", {
      level: perk.level,
      perk: perkName(perk),
      remaining: perk.remaining.toLocaleString(),
    })
  return { perkName, perkText }
}
