// 설치 연습 화면의 진행 규칙. 화면과 타이머는 여기에 없고, 상태를 받아 다음 상태를 돌려주는 함수만 있다.

export type Tone = "plain" | "dim" | "ok" | "warn" | "accent" | "head" | "bar"

// 화면에 찍히는 한 줄. cols가 있으면 표처럼 칸을 맞춘다.
export type OutBeat = { kind: "out"; text: string; tone?: Tone; cols?: string[]; wait?: number }

// 방문자가 입력하는 한 줄.
//   field   앞선 frame의 칸을 채운다(설치 마법사, 편집기)
//   preset  이미 채워져 있어 Enter만 누르는 값
//   mask    dots는 •로, silent는 아무것도 보이지 않게(ssh 비밀번호)
//   chord   글자가 아니라 함께 누르는 키(Ctrl+B 등)
//   paste   한 번에 붙여 넣는 여러 줄
export type InBeat = {
  kind: "in"
  text: string
  prompt?: string
  field?: string
  preset?: string
  mask?: "dots" | "silent"
  chord?: boolean
  paste?: boolean
  note?: string
}

export type FrameLine = {
  text?: string
  tone?: Tone
  logo?: boolean
  field?: string
  prompt?: string
  placeholder?: string
  preset?: string
}

// 화면 전체를 다시 그리는 프로그램(설치 마법사, 편집기)의 한 장면. 앞 장면을 지우고 그린다. lines가 비면 지우기만 한다.
export type FrameBeat = { kind: "frame"; lines: FrameLine[]; wait?: number }

export type Beat = OutBeat | InBeat | FrameBeat

export type SimStep = {
  id: string
  // 창 제목에 보이는 지금 위치
  where: string
  beats: Beat[]
  // 내 서버에서 그대로 쓰는 명령. 한 항목이 복사 단위 하나다.
  commands: string[]
}

export type SimState = { step: number; beat: number; typed: number }

// typing 입력 중, ready 입력을 마쳐 Enter를 기다림, printing 출력 중, paused 단계가 끝나 설명을 읽는 중, done 모두 끝남
export type SimPhase = "typing" | "ready" | "printing" | "paused" | "done"

export type ScreenLine = {
  key: string
  kind: "out" | "in" | "logo"
  text: string
  tone?: Tone
  cols?: string[]
  prompt?: string
  placeholder?: string
  mask?: "dots" | "silent"
  chord?: boolean
  // 커서가 놓인 줄
  active?: boolean
  frame?: boolean
}

export const START: SimState = { step: 0, beat: 0, typed: 0 }

const DEFAULT_WAIT = 110

const beatAt = (steps: SimStep[], state: SimState) => steps[state.step]?.beats[state.beat]

export const currentInput = (steps: SimStep[], state: SimState): InBeat | null => {
  const beat = beatAt(steps, state)
  return beat?.kind === "in" ? beat : null
}

export const phaseOf = (steps: SimStep[], state: SimState): SimPhase => {
  const step = steps[state.step]
  if (!step) return "done"
  const beat = step.beats[state.beat]
  if (!beat) return state.step >= steps.length - 1 ? "done" : "paused"
  if (beat.kind !== "in") return "printing"
  return state.typed < beat.text.length ? "typing" : "ready"
}

// 긴 명령도 스물네 번쯤 누르면 끝나도록 한 번에 들어가는 글자 수를 정한다.
export const strideFor = (text: string) => Math.max(1, Math.ceil(text.length / 24))

// 아무 키나 한 번 누른 것. 함께 누르는 키와 붙여 넣기는 한 번에 끝난다.
export const press = (steps: SimStep[], state: SimState, times = 1): SimState => {
  const input = currentInput(steps, state)
  if (!input || phaseOf(steps, state) !== "typing") return state
  const stride = input.chord || input.paste ? input.text.length : strideFor(input.text) * Math.max(1, times)
  return { ...state, typed: Math.min(input.text.length, state.typed + stride) }
}

export const erase = (steps: SimStep[], state: SimState): SimState => {
  const input = currentInput(steps, state)
  if (!input || !state.typed) return state
  return { ...state, typed: input.chord || input.paste ? 0 : Math.max(0, state.typed - strideFor(input.text)) }
}

export const fill = (steps: SimStep[], state: SimState): SimState => {
  const input = currentInput(steps, state)
  return input ? { ...state, typed: input.text.length } : state
}

// Enter. 입력을 다 마쳤을 때만 실행한다.
export const enter = (steps: SimStep[], state: SimState): SimState =>
  phaseOf(steps, state) === "ready" ? { ...state, beat: state.beat + 1, typed: 0 } : state

// 출력 한 줄을 더 보여 준다.
export const tick = (steps: SimStep[], state: SimState): SimState =>
  phaseOf(steps, state) === "printing" ? { ...state, beat: state.beat + 1, typed: 0 } : state

// 다음 입력이나 단계 끝까지 출력을 한 번에 보여 준다.
export const settle = (steps: SimStep[], state: SimState): SimState => {
  let next = state
  while (phaseOf(steps, next) === "printing") next = tick(steps, next)
  return next
}

export const waitOf = (steps: SimStep[], state: SimState) => {
  const beat = beatAt(steps, state)
  return beat && beat.kind !== "in" ? (beat.wait ?? DEFAULT_WAIT) : 0
}

export const jumpTo = (steps: SimStep[], step: number): SimState => ({
  step: Math.min(Math.max(0, step), Math.max(0, steps.length - 1)),
  beat: 0,
  typed: 0,
})

// 남은 입력과 출력을 건너뛰고 이 단계의 설명으로 간다.
export const finishStep = (steps: SimStep[], state: SimState): SimState => {
  const step = steps[state.step]
  return step ? { ...state, beat: step.beats.length, typed: 0 } : state
}

export const nextStep = (steps: SimStep[], state: SimState): SimState =>
  phaseOf(steps, state) === "paused" ? jumpTo(steps, state.step + 1) : state

// 단추 하나나 화면 누르기로 진행할 때의 한 걸음.
export const act = (steps: SimStep[], state: SimState): SimState => {
  switch (phaseOf(steps, state)) {
    case "typing":
      return fill(steps, state)
    case "ready":
      return enter(steps, state)
    case "printing":
      return settle(steps, state)
    case "paused":
      return nextStep(steps, state)
    default:
      return state
  }
}

// 지금까지 화면에 쌓인 줄. 앞 단계의 기록도 그대로 남는다.
export const screenLines = (steps: SimStep[], state: SimState): ScreenLine[] => {
  let lines: ScreenLine[] = []
  let fields: Record<string, ScreenLine> = {}
  // 화면 전체를 쓰는 프로그램 안에서 누른 키는 그 프로그램이 끝나면 함께 사라진다.
  let framed = false

  const show = (beat: Beat, key: string, typed: number | null) => {
    if (beat.kind === "frame") {
      lines = lines.filter((line) => !line.frame)
      fields = {}
      framed = beat.lines.length > 0
      beat.lines.forEach((line, index) => {
        const made: ScreenLine = line.logo
          ? { key: `${key}-${index}`, kind: "logo", text: "", frame: true }
          : line.field
            ? { key: `${key}-${index}`, kind: "in", text: line.preset ?? "", prompt: line.prompt, placeholder: line.placeholder, frame: true }
            : { key: `${key}-${index}`, kind: "out", text: line.text ?? "", tone: line.tone, frame: true }
        if (line.field) fields[line.field] = made
        lines.push(made)
      })
      return
    }
    if (beat.kind === "out") {
      lines.push({ key, kind: "out", text: beat.text, tone: beat.tone, cols: beat.cols, frame: framed || undefined })
      return
    }
    // typed가 null이면 이미 실행한 입력이다.
    const active = typed !== null
    const text = beat.text ? beat.text.slice(0, typed ?? beat.text.length) : (beat.preset ?? "")
    const target = beat.field ? fields[beat.field] : undefined
    if (target) {
      Object.assign(target, { text, mask: beat.mask, chord: beat.chord, active })
      return
    }
    lines.push({ key, kind: "in", text, prompt: beat.prompt, mask: beat.mask, chord: beat.chord, active, frame: framed || undefined })
  }

  steps.slice(0, state.step + 1).forEach((step, stepIndex) => {
    const reached = stepIndex < state.step ? step.beats.length : state.beat
    step.beats.forEach((beat, beatIndex) => {
      const key = `${stepIndex}-${beatIndex}`
      if (beatIndex < reached) show(beat, key, null)
      else if (beatIndex === reached && beat.kind === "in") show(beat, key, state.typed)
    })
  })
  return lines
}
