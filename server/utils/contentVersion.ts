import { getJson } from "./goapi"

// GOAPI가 남긴 변경 기록을 따라가며, 저장해 둔 화면과 자료를 다시 써도 되는지 판단한다.
// NUBO 웹을 거친 변경은 바로, 앱처럼 GOAPI에 직접 보낸 변경은 최대 CHECK_INTERVAL 안에 알아챈다.
const CHECK_INTERVAL = 1000
const MAX_POSTS = 5000

type Change = { seq: number; board?: string; post?: number }
type Snapshot = { boot: string; seq: number; reset?: boolean; changes?: Change[] }

/** 무엇이 몇 번째 변경에서 마지막으로 바뀌었는지 기억한다. */
export class ChangeTracker {
  boot = ""
  /** 마지막으로 읽은 번호. 종류와 관계없이 무엇이든 바뀌면 커진다. */
  seq = 0
  /** 설정 변경이나 글 이동처럼 범위를 모르는 마지막 변경 */
  all = 0
  private boards = new Map<string, number>()
  private posts = new Map<number, number>()

  apply(snapshot: Snapshot) {
    if (snapshot.reset || snapshot.boot !== this.boot) {
      this.boot = snapshot.boot
      this.seq = snapshot.seq
      this.forgetAll(snapshot.seq)
      return
    }
    for (const change of snapshot.changes ?? []) {
      if (change.board && change.post) {
        this.boards.set(change.board.toLowerCase(), change.seq)
        this.posts.set(change.post, change.seq)
      } else {
        this.forgetAll(change.seq)
      }
    }
    this.seq = snapshot.seq
    if (this.posts.size > MAX_POSTS || this.boards.size > MAX_POSTS) this.forgetAll(snapshot.seq)
  }

  private forgetAll(seq: number) {
    this.all = seq
    this.boards.clear()
    this.posts.clear()
  }

  /** 이 주소의 화면에 보이는 내용이 바뀌면 달라지는 값 */
  versionOf(route: string): string {
    const match = /^\/board\/([^/]+)(?:\/(\d+)\/?$|\/|$)/.exec(route)
    if (!match) return `${this.boot}-${this.seq}`
    const own = match[2] ? this.posts.get(Number(match[2])) : this.boards.get(decode(match[1] ?? "").toLowerCase())
    return `${this.boot}-${Math.max(this.all, own ?? 0)}`
  }

  /** 메뉴와 스킨처럼 사이트 전체 설정이 바뀌면 달라지는 값 */
  get settingsVersion() {
    return `${this.boot}-${this.all}`
  }
}

const decode = (value: string) => {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

const isSnapshot = (value: unknown): value is Snapshot => {
  const data = value as Snapshot | null
  return typeof data?.boot === "string" && data.boot !== "" && Number.isSafeInteger(data.seq)
}

const tracker = new ChangeTracker()
let usable = false
let checkedAt = 0
let checking: Promise<ChangeTracker | null> | null = null
let marks = 0

/** 다음 요청이 새 번호를 확인하게 한다. */
export const markContentChanged = () => {
  marks++
  checkedAt = 0
  checking = null
}

/** 최신 변경 기록. 확인할 수 없으면(예전 GOAPI, 연결 실패) null이고, 이때는 아무것도 저장하거나 다시 쓰지 않는다. */
export const contentChanges = async (apiBase: string): Promise<ChangeTracker | null> => {
  if (checkedAt && Date.now() - checkedAt < CHECK_INTERVAL) return usable ? tracker : null
  if (checking) return checking
  const startedAt = marks
  const request = getJson(`${apiBase}/home/content-version?boot=${tracker.boot}&since=${tracker.seq}`, {}, 1000)
    .then(({ status, body }) => {
      const snapshot: unknown = status === 200 ? JSON.parse(body) : null
      if (!isSnapshot(snapshot)) return false
      // 먼저 보낸 확인이 늦게 돌아와도 번호를 되돌리지 않는다.
      if (snapshot.reset || snapshot.boot !== tracker.boot || snapshot.seq >= tracker.seq) tracker.apply(snapshot)
      return true
    })
    .catch(() => false)
    .then((ok) => {
      usable = ok
      // 확인하는 사이에 내용이 바뀌었으면 이 결과를 다음 요청에 물려주지 않는다.
      if (startedAt === marks) {
        checkedAt = Date.now()
        checking = null
      }
      return ok ? tracker : null
    })
  checking = request
  return request
}
