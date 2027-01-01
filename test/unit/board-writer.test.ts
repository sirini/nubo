import { describe, expect, it } from "vitest"
import { BOARD, BOARD_CONFIG, type BoardConfig } from "../../app/types/board"
import { canWriteOn } from "../../app/utils/boardWriter"

const on = (write: number, more: Partial<BoardConfig> = {}): BoardConfig => ({ ...BOARD_CONFIG, level: { ...BOARD_CONFIG.level, write }, ...more })
const guest = { uid: 0, level: 0 }

describe("글쓰기 버튼을 보여 줄 사람", () => {
  it("레벨이 모자라면 보여 주지 않고, 손님은 새 회원으로 본다", () => {
    expect([on(0), on(1), on(5), on(254)].map((config) => canWriteOn(config, guest, false))).toEqual([true, true, false, false])
    expect([on(1), on(5), on(254)].map((config) => canWriteOn(config, { uid: 7, level: 3 }, false))).toEqual([true, false, true])
    expect(canWriteOn(on(9), { uid: 7, level: 3 }, true)).toBe(true)
  })
  it("블로그에는 주인만 쓴다", () => {
    const blog = on(0, { type: BOARD.BLOG, admin: { group: 1, board: 7 } })
    expect([guest, { uid: 7, level: 1 }, { uid: 1, level: 9 }].map((user) => canWriteOn(blog, user, user.uid === 1))).toEqual([false, true, false])
  })
})
