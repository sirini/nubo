<template>
  <section aria-labelledby="sim-title">
    <h2 id="sim-title" class="sr-only">{{ t("bbsHub.simTitle") }}</h2>

    <!-- 단계는 순서가 있는 목록이다. 번호를 누르면 그 단계의 처음으로 간다. -->
    <ol class="rail" :aria-label="t('bbsHub.simSteps')">
      <li v-for="(step, index) in steps" :key="step.id">
        <button
          type="button"
          class="rail-step"
          :class="{ current: index === state.step, done: index < state.step }"
          :aria-current="index === state.step ? 'step' : undefined"
          @click="go(index)"
        >
          <span class="bbs-pixel text-[11px] font-bold" aria-hidden="true">{{ index < state.step ? "✓" : index + 1 }}</span>
          <span class="sr-only">{{ index + 1 }}. </span>
          <span>{{ notes.steps[step.id].name }}</span>
          <span v-if="index < state.step" class="sr-only">({{ t("bbsHub.simStepDone") }})</span>
        </button>
      </li>
    </ol>

    <div class="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_23rem]">
      <div class="min-w-0">
        <SimTerminal
          ref="terminal"
          :lines="lines"
          :label="t('bbsHub.simTerminalLabel')"
          :name="t('bbsHub.simTerminal')"
          :where="current.where"
          :status="`[${state.step + 1}/${steps.length}] ${note.title}`"
          :hint="hint"
          @press="onPress"
          @erase="apply(erase(steps, state))"
          @enter="onEnter"
          @act="onAct"
          @focusin="focused = true"
          @focusout="focused = false"
        />

        <p class="mt-3 flex min-h-12 gap-2 break-keep text-[15px] leading-6" aria-live="polite">
          <template v-if="lineNote">
            <span class="bbs-pixel pt-0.5 text-[11px] font-bold text-primary" aria-hidden="true">▶</span>
            <span>{{ lineNote }}</span>
          </template>
        </p>

        <div class="mt-2 flex flex-wrap items-center gap-2">
          <Button size="lg" class="h-12 px-6 text-base font-bold" :aria-disabled="phase === 'printing'" @click="onAct">
            {{ actLabel }}
          </Button>
          <Button variant="outline" class="h-12 px-4 font-semibold" :aria-pressed="auto" @click="auto = !auto">
            {{ auto ? t("bbsHub.simStop") : t("bbsHub.simAuto") }}
          </Button>
          <span class="flex flex-wrap gap-x-1">
            <Button variant="ghost" class="h-12 px-3" :disabled="state.step === 0" @click="go(state.step - 1)">{{ t("bbsHub.simPrev") }}</Button>
            <Button variant="ghost" class="h-12 px-3" :disabled="phase === 'paused' || phase === 'done'" @click="apply(finishStep(steps, state))">
              {{ t("bbsHub.simSkip") }}
            </Button>
            <Button v-if="phase !== 'done'" variant="ghost" class="h-12 px-3" :disabled="state.step === 0 && state.beat === 0 && state.typed === 0" @click="go(0)">
              {{ t("bbsHub.simRestart") }}
            </Button>
          </span>
        </div>
        <p class="mt-4 break-keep text-sm leading-6 text-muted-foreground">{{ t("bbsHub.simSafe") }}</p>
      </div>

      <aside class="self-start border-2 border-foreground bg-card p-5 sm:p-6" :aria-label="note.title">
        <p class="bbs-pixel text-[11px] font-bold text-primary">{{ t("bbsHub.simStepOf", { n: state.step + 1, total: steps.length }) }}</p>
        <h3 class="bbs-pixel mt-2 break-keep text-[22px] font-bold leading-snug">{{ note.title }}</h3>

        <dl class="mt-4 space-y-4 break-keep text-[15px] leading-7">
          <div>
            <dt class="text-sm font-semibold text-muted-foreground">{{ t("bbsHub.simDoes") }}</dt>
            <dd>{{ note.does }}</dd>
          </div>
          <div>
            <dt class="text-sm font-semibold text-muted-foreground">{{ t("bbsHub.simWhy") }}</dt>
            <dd>{{ note.why }}</dd>
          </div>
          <div class="border-l-4 border-primary bg-secondary px-4 py-3">
            <dt class="text-sm font-semibold">{{ t("bbsHub.simPhp") }}</dt>
            <dd>{{ note.php }}</dd>
          </div>
        </dl>

        <!-- 자동으로 볼 때 설명을 읽을 시간이 얼마나 남았는지 보여 준다. -->
        <div v-if="auto && phase === 'paused'" :key="state.step" class="read-bar" :style="{ animationDuration: `${readTime}ms` }" aria-hidden="true"></div>

        <Button variant="outline" size="sm" class="mt-5 font-semibold" @click="copy">
          {{ copied ? t("bbsHub.simCopied") : t("bbsHub.simCopy") }}
        </Button>

        <div v-if="phase === 'done'" class="mt-6 border-t-2 border-foreground pt-5">
          <h4 class="bbs-pixel text-[11px] font-bold text-primary">{{ t("bbsHub.simDoneTitle") }}</h4>
          <div class="mt-3 border-2 border-foreground">
            <SetupPreview :name="notes.script.siteName" :boards="FIRST_BOARDS" skin="minimal" :url="SITE_HOST" />
          </div>
          <p class="mt-4 break-keep text-[15px] leading-7">{{ t("bbsHub.simDoneBody") }}</p>
          <Button class="mt-4 h-11 px-5 font-bold" as-child><a href="#install-real">{{ t("bbsHub.simStartReal") }}</a></Button>
        </div>
      </aside>
    </div>

    <p class="sr-only" aria-live="polite">{{ announce }}</p>
  </section>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import type { InstallNotes } from "../data/installNotes"
import { SITE_HOST, type InstallStep } from "../data/installScript"
import {
  START,
  act,
  currentInput,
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
  tick,
  waitOf,
  type SimState,
} from "../lib/installSim"
import type { DemoBoard } from "./SetupDemo.vue"
import SetupPreview from "./SetupPreview.vue"
import SimTerminal from "./SimTerminal.vue"

const props = defineProps<{ steps: InstallStep[]; notes: InstallNotes }>()
const { t } = useI18n()

// goapi install이 처음 만드는 두 게시판
const FIRST_BOARDS: DemoBoard[] = [
  { key: "talk", name: "hub.blockTalk" },
  { key: "photo", name: "hub.blockPhoto" },
]

const state = ref<SimState>({ ...START })
const auto = ref(false)
const focused = ref(false)
const reduced = ref(false)
const touch = ref(false)
const copied = ref(false)
const terminal = ref<InstanceType<typeof SimTerminal>>()

const phase = computed(() => phaseOf(props.steps, state.value))
const current = computed(() => props.steps[state.value.step]!)
const note = computed(() => props.notes.steps[current.value.id])
const lines = computed(() => screenLines(props.steps, state.value))
const input = computed(() => currentInput(props.steps, state.value))

// 출력이 나오는 동안에도 방금 입력한 줄의 설명을 그대로 둔다.
const lineNote = computed(() => {
  const beats = current.value.beats.slice(0, state.value.beat + 1)
  for (let index = beats.length - 1; index >= 0; index--) {
    const beat = beats[index]!
    if (beat.kind === "in") return beat.note ? props.notes.lines[beat.note] || "" : ""
  }
  return ""
})

const hint = computed(() => {
  if (phase.value === "printing") return t("bbsHub.simHintRunning")
  if (phase.value === "done") return t("bbsHub.simHintDone")
  if (auto.value && phase.value === "paused") return t("bbsHub.simHintReading")
  if (touch.value) return t("bbsHub.simHintTouch")
  if (phase.value === "paused") return focused.value ? t("bbsHub.simHintPaused") : t("bbsHub.simHintPausedIdle")
  if (!focused.value) return t("bbsHub.simHintIdle")
  if (phase.value === "ready") return t("bbsHub.simHintEnter")
  if (input.value?.chord) return t("bbsHub.simHintKey")
  return input.value?.paste ? t("bbsHub.simHintPaste") : t("bbsHub.simHintType")
})

const actLabel = computed(() => {
  switch (phase.value) {
    case "typing":
      return input.value?.chord ? t("bbsHub.simKey") : input.value?.paste ? t("bbsHub.simPaste") : t("bbsHub.simType")
    case "ready":
      return t("bbsHub.simRun")
    case "printing":
      return t("bbsHub.simRunning")
    case "paused":
      return t("bbsHub.simNext")
    default:
      return t("bbsHub.simRestart")
  }
})

const announce = computed(() => `${state.value.step + 1}/${props.steps.length} ${note.value.title}. ${note.value.does}`)

// 읽을 글이 길수록 오래 멈춘다.
const readTime = computed(() => Math.min(16000, 3500 + 55 * (note.value.does + note.value.why + note.value.php).length))

// 움직임을 줄인 화면에서는 출력을 한 줄씩 보여 주지 않고 한 번에 보여 준다.
const apply = (next: SimState) => {
  state.value = reduced.value ? settle(props.steps, next) : next
}
const onPress = () => apply(reduced.value ? fill(props.steps, state.value) : press(props.steps, state.value))
// Enter는 입력 중이면 나머지를 채우고, 다 채웠으면 실행하고, 단계가 끝났으면 다음으로 간다.
const onEnter = () => {
  if (phase.value !== "printing") apply(act(props.steps, state.value))
}
const onAct = () => {
  if (phase.value === "done") go(0)
  else if (phase.value !== "printing") apply(act(props.steps, state.value))
}
const go = (step: number) => apply(jumpTo(props.steps, step))

const copy = async () => {
  try {
    await navigator.clipboard.writeText(current.value.commands.join("\n"))
    copied.value = true
    window.setTimeout(() => (copied.value = false), 1600)
  } catch {
    toast(t("board.copyCodeFailed"))
  }
}

let timer: number | undefined
const plan = () => {
  window.clearTimeout(timer)
  const steps = props.steps
  switch (phase.value) {
    case "printing":
      timer = window.setTimeout(() => apply(tick(steps, state.value)), waitOf(steps, state.value))
      break
    case "typing":
      if (!auto.value) break
      timer = window.setTimeout(
        () => apply(reduced.value ? fill(steps, state.value) : press(steps, state.value)),
        reduced.value || input.value?.chord || input.value?.paste ? 600 : 40,
      )
      break
    case "ready":
      if (auto.value) timer = window.setTimeout(() => apply(enter(steps, state.value)), 480)
      break
    case "paused":
      if (auto.value) timer = window.setTimeout(() => apply(nextStep(steps, state.value)), readTime.value)
      break
    case "done":
      auto.value = false
  }
}

onMounted(() => {
  reduced.value = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  touch.value = window.matchMedia("(hover: none) and (pointer: coarse)").matches
  watch([state, auto], plan, { flush: "post", immediate: true })
})
onBeforeUnmount(() => window.clearTimeout(timer))
</script>

<style scoped>
/* relative: 숨은 글자가 이 줄 밖으로 나가 페이지 폭을 늘리지 않게 한다. */
.rail {
  position: relative;
  display: flex;
  overflow-x: auto;
  border: 2px solid var(--foreground);
  background: var(--card);
  scrollbar-width: thin;
}
.rail li {
  flex: 1 0 auto;
}
.rail li + li {
  border-left: 1px solid var(--border);
}
.rail-step {
  display: flex;
  width: 100%;
  align-items: baseline;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.7rem 0.8rem;
  font-size: 0.875rem;
  font-weight: 600;
  white-space: nowrap;
}
.rail-step.done {
  color: var(--muted-foreground);
}
.rail-step:hover {
  background: var(--secondary);
}
/* 뒤집힌 칸은 지금 있는 자리다. */
.rail-step.current {
  background: var(--bbs-cursor);
  color: var(--bbs-cursor-on);
}
.rail-step:focus-visible {
  outline: 3px solid var(--ring);
  outline-offset: -3px;
}

.read-bar {
  height: 4px;
  margin-top: 1.25rem;
  background: var(--primary);
  transform-origin: left;
  animation: read-left linear forwards;
}
@keyframes read-left {
  from {
    transform: scaleX(1);
  }
  to {
    transform: scaleX(0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .read-bar {
    animation: none;
  }
}
</style>
