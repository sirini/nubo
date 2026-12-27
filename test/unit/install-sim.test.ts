import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { installNotes } from "../../app/skins/nubo-bbs-hub-home/data/installNotes"
import { STEP_IDS, buildInstallScript, nginxConfig } from "../../app/skins/nubo-bbs-hub-home/data/installScript"
import {
  START,
  act,
  enter,
  erase,
  fill,
  finishStep,
  jumpTo,
  nextStep,
  phaseOf,
  press,
  screenLines,
  settle,
  strideFor,
  tick,
  type SimState,
  type SimStep,
} from "../../app/skins/nubo-bbs-hub-home/lib/installSim"

const demo: SimStep[] = [
  {
    id: "one",
    where: "pc",
    commands: ["ls"],
    beats: [
      { kind: "in", prompt: "$ ", text: "ls -al", note: "list" },
      { kind: "out", text: "a.txt" },
      { kind: "out", text: "b.txt" },
      { kind: "in", prompt: "password: ", text: "secret", mask: "silent" },
    ],
  },
  {
    id: "two",
    where: "server",
    commands: ["setup"],
    beats: [
      { kind: "in", prompt: "$ ", text: "setup" },
      { kind: "frame", lines: [{ text: "page 1" }, { field: "name", prompt: "> ", placeholder: "site" }, { field: "host", prompt: "> ", preset: "localhost" }] },
      { kind: "in", field: "name", text: "NUBO" },
      { kind: "in", field: "host", text: "", preset: "localhost" },
      { kind: "frame", lines: [{ text: "page 2" }, { field: "keys", prompt: "" }] },
      { kind: "in", field: "keys", text: "Ctrl+B  C", chord: true },
      { kind: "frame", lines: [] },
      { kind: "out", text: "done" },
    ],
  },
]

// 사람이 끝까지 진행한 것처럼 한 걸음씩 나아간다.
const run = (steps: SimStep[], until: (state: SimState) => boolean) => {
  let state = START
  for (let guard = 0; guard < 5000 && !until(state); guard++) {
    const phase = phaseOf(steps, state)
    state = phase === "printing" ? tick(steps, state) : act(steps, state)
    if (phase === "done") break
  }
  return state
}

describe("install practice state", () => {
  it("types the scripted command whatever key is pressed", () => {
    expect(phaseOf(demo, START)).toBe("typing")
    const one = press(demo, START)
    expect(screenLines(demo, one).at(-1)).toMatchObject({ prompt: "$ ", text: "l", active: true })
    expect(erase(demo, one)).toEqual(START)
    expect(enter(demo, one)).toEqual(one)
    const typed = press(demo, START, 99)
    expect(phaseOf(demo, typed)).toBe("ready")
    expect(press(demo, typed)).toEqual(typed)
  })

  it("keeps long commands to about two dozen key presses", () => {
    expect(strideFor("ls")).toBe(1)
    expect(strideFor("x".repeat(72))).toBe(3)
  })

  it("prints output line by line and stops at the next input", () => {
    const ran = enter(demo, fill(demo, START))
    expect(phaseOf(demo, ran)).toBe("printing")
    expect(screenLines(demo, tick(demo, ran)).map((line) => line.text)).toEqual(["ls -al", "a.txt"])
    const settled = settle(demo, ran)
    expect(phaseOf(demo, settled)).toBe("typing")
    expect(settled.beat).toBe(3)
    expect(tick(demo, settled)).toEqual(settled)
  })

  it("pauses at the end of a step and moves on only from there", () => {
    expect(nextStep(demo, START)).toEqual(START)
    const paused = finishStep(demo, START)
    expect(phaseOf(demo, paused)).toBe("paused")
    expect(nextStep(demo, paused)).toEqual({ step: 1, beat: 0, typed: 0 })
    expect(phaseOf(demo, finishStep(demo, jumpTo(demo, 1)))).toBe("done")
    expect(jumpTo(demo, 99).step).toBe(1)
    expect(jumpTo(demo, -3).step).toBe(0)
  })

  it("moves one stage per press of the single button", () => {
    const filled = act(demo, START)
    expect(phaseOf(demo, filled)).toBe("ready")
    const ran = act(demo, filled)
    expect(phaseOf(demo, ran)).toBe("printing")
    expect(phaseOf(demo, act(demo, ran))).toBe("typing")
  })

  it("keeps earlier steps on screen and hides a silent password", () => {
    const state = jumpTo(demo, 1)
    const lines = screenLines(demo, state)
    expect(lines.map((line) => line.text)).toEqual(["ls -al", "a.txt", "b.txt", "secret", ""])
    expect(lines[3]).toMatchObject({ mask: "silent", active: false })
    expect(lines.at(-1)).toMatchObject({ prompt: "$ ", active: true })
  })

  it("redraws a full-screen program and fills its fields in place", () => {
    let state = settle(demo, enter(demo, fill(demo, jumpTo(demo, 1))))
    const frame = () => screenLines(demo, state).filter((line) => line.frame)
    expect(frame().map((line) => [line.text, line.placeholder, Boolean(line.active)])).toEqual([
      ["page 1", undefined, false],
      ["", "site", true],
      ["localhost", undefined, false],
    ])
    state = press(demo, state)
    expect(frame()[1]).toMatchObject({ text: "N", active: true })
    state = settle(demo, enter(demo, fill(demo, state)))
    // 이미 채워진 칸은 Enter만 기다린다.
    expect(phaseOf(demo, state)).toBe("ready")
    expect(frame()[2]).toMatchObject({ text: "localhost", active: true })
    state = settle(demo, enter(demo, state))
    expect(frame().map((line) => line.text)).toEqual(["page 2", ""])
    state = press(demo, state)
    expect(frame()[1]).toMatchObject({ text: "Ctrl+B  C", chord: true })
    state = settle(demo, enter(demo, state))
    expect(phaseOf(demo, state)).toBe("done")
    expect(screenLines(demo, state).some((line) => line.frame)).toBe(false)
    expect(screenLines(demo, state).at(-1)?.text).toBe("done")
  })
})

describe("install practice script", () => {
  const scripts = ["ko", "en"].map((locale) => ({ locale, notes: installNotes(locale), steps: buildInstallScript("2.1.1", installNotes(locale).script) }))

  it("has an explanation for every step and every typed line in both languages", () => {
    for (const { notes, steps } of scripts) {
      expect(steps.map((step) => step.id)).toEqual([...STEP_IDS])
      for (const step of steps) {
        const note = notes.steps[step.id]
        for (const text of [note.name, note.title, note.does, note.why, note.php]) expect(text.length).toBeGreaterThan(1)
        expect(step.commands.length).toBeGreaterThan(0)
        for (const beat of step.beats) {
          if (beat.kind !== "in") continue
          expect(beat.note, `${step.id}: ${beat.text}`).toBeTruthy()
          expect(notes.lines[beat.note!], beat.note).toBeTruthy()
        }
      }
    }
    expect(Object.keys(scripts[0]!.notes.lines).sort()).toEqual(Object.keys(scripts[1]!.notes.lines).sort())
  })

  it("can be played from the first prompt to the last line", () => {
    for (const { steps } of scripts) {
      const end = run(steps, (state) => phaseOf(steps, state) === "done")
      expect(phaseOf(steps, end)).toBe("done")
      expect(end.step).toBe(steps.length - 1)
      const lines = screenLines(steps, end)
      expect(lines.some((line) => line.frame)).toBe(false)
      expect(lines.at(-1)?.text).toContain("text/html")
      // 편집기 안에서 누른 키는 편집기와 함께 사라지고, 셸에서 누른 키는 기록에 남는다.
      expect(lines.some((line) => line.text === "Ctrl+X")).toBe(false)
      expect(lines.some((line) => line.text === "Ctrl+B  D" && line.chord)).toBe(true)
    }
  })

  it("fills only fields that the wizard screen in front of it has", () => {
    for (const { steps } of scripts) {
      for (const step of steps) {
        let fields: string[] = []
        for (const beat of step.beats) {
          if (beat.kind === "frame") fields = beat.lines.flatMap((line) => (line.field ? [line.field] : []))
          else if (beat.kind === "in" && beat.field) expect(fields, `${step.id}: ${beat.field}`).toContain(beat.field)
        }
      }
    }
  })

  it("uses only documentation addresses", () => {
    for (const { steps } of scripts) {
      const text = JSON.stringify(steps)
      const addresses = text.match(/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g) || []
      expect(addresses.filter((address) => address !== "127.0.0.1" && !address.startsWith("203.0.113."))).toEqual([])
      const hosts = text.match(/https?:\/\/[\w.-]+/g) || []
      const allowed = ["https://community.example.com", "https://github.com", "https://deb.nodesource.com", "http://archive.ubuntu.com", "http://127.0.0.1"]
      expect(hosts.filter((host) => !allowed.includes(host))).toEqual([])
    }
  })

  it("teaches the commands of the install guide", () => {
    const guide = readFileSync(resolve(process.cwd(), "docs/GETTING_STARTED.md"), "utf8")
    const commands = scripts[0]!.steps.flatMap((step) => step.commands.flatMap((command) => command.split("\n")))
    for (const line of [
      "CREATE DATABASE nubo CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;",
      "GRANT ALL PRIVILEGES ON nubo.* TO 'nubo'@'localhost';",
      "FLUSH PRIVILEGES;",
      "git clone https://github.com/sirini/nubo.git",
      "cd nubo",
      "./bin/nubo download",
      "NUBO_ENV_FILE=.env.goapi ./bin/goapi install",
      "npm ci",
      "npm run build",
      "./bin/nubo doctor",
      "NUBO_ENV_FILE=.env.goapi ./bin/goapi",
      "npm start",
    ]) {
      expect(guide, line).toContain(line)
      expect(commands, line).toContain(line)
    }
    expect(commands).toContain("./bin/nubo setup")
    expect(guide).toContain("./bin/nubo setup")
  })

  it("shows the wizard and doctor wording of the real tool", () => {
    const setup = readFileSync(resolve(process.cwd(), "tools/nubo/setup.go"), "utf8")
    const doctor = readFileSync(resolve(process.cwd(), "tools/nubo/doctor.go"), "utf8")
    const download = readFileSync(resolve(process.cwd(), "tools/nubo/download.go"), "utf8")
    const shown = JSON.stringify(scripts[0]!.steps)
    for (const text of ["1. 커뮤니티 기본 정보", "2. 최초 관리자 계정", "3. MySQL / MariaDB 연결", "4. AI 글쓰기 어시스턴트 (선택)", "5. 설정 요약 확인", "tab 이동  enter 다음/확정  esc 이전/취소", "NUBO v2 초기 설정을 완료했습니다."]) {
      expect(setup, text).toContain(text)
      expect(shown, text).toContain(text)
    }
    for (const text of ["GOAPI Runtime", ".env 설정 권한", "Web 프로덕션 빌드", "GOAPI /ready", "Web /health"]) {
      expect(doctor, text).toContain(text)
      expect(shown, text).toContain(text)
    }
    for (const text of ["릴리스 계약 확인", "공식 runtime 다운로드", "runtime 내부 검증", "작업 공간에 원자적 배치", "NUBO runtime 준비 완료", "NUBO가 자동으로 하지 않은 작업"]) {
      expect(download, text).toContain(text)
      expect(shown, text).toContain(text)
    }
  })

  it("pastes the Nginx template with practice values", () => {
    const template = readFileSync(resolve(process.cwd(), "deploy/nginx/nubo.conf.in"), "utf8")
    const filled = template
      .replaceAll("@NUBO_DOMAIN@", "community.example.com")
      .replaceAll("@NUBO_MAX_BODY_SIZE@", "100m")
      .replaceAll("@NUBO_UPLOAD_DIR@", "/home/ubuntu/nubo/upload")
      .replaceAll("@NUBO_GOAPI_PATH@", "goapi")
      .replaceAll("@NUBO_GOAPI_PORT@", "3006")
      .replaceAll("@NUBO_WEB_PORT@", "3000")
    expect(nginxConfig()).toBe(filled.trimEnd())
  })
})
