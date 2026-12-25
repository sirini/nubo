import type { LevelPerk } from "~/types/reward"

// 레벨이 오르면 할 수 있는 일을 문장으로 바꾼다.
export const useLevelPerk = () => {
  const { t } = useI18n()
  const perkName = (perk: LevelPerk) =>
    perk.key === "affiliate"
      ? t("daily.perkAffiliate")
      : t("daily.perkBoardWrite", { board: recoverChars(perk.boardName) })
  const perkText = (perk: LevelPerk) =>
    t("daily.perkNext", {
      level: perk.level,
      perk: perkName(perk),
      remaining: perk.remaining.toLocaleString(),
    })
  return { perkName, perkText }
}
