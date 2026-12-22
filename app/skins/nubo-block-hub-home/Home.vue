<template>
  <BlockHome>
    <template #intro>
      <section
        class="mb-3 grid grid-cols-1 overflow-hidden rounded-lg bg-card lg:grid-cols-[minmax(0,1fr)_auto]"
        aria-labelledby="hub-intro-title"
      >
        <div class="flex min-w-0 flex-col justify-center px-6 py-9 sm:px-10 sm:py-12">
          <h1
            id="hub-intro-title"
            class="max-w-[14em] text-balance text-4xl leading-[1.22] tracking-[-0.03em] sm:text-5xl"
            style="font-family: var(--font-display, inherit); font-weight: 600"
          >
            {{ t("blockSkin.introTitle") }}
          </h1>
          <p class="mt-5 max-w-[36em] text-pretty break-keep text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            {{ t("blockSkin.introBody") }}
          </p>
          <div class="mt-7 flex flex-wrap gap-3">
            <Button size="lg" class="text-base font-semibold" as-child>
              <a :href="`${REPOSITORY}/blob/main/docs/GETTING_STARTED.md`">{{
                t("blockSkin.introInstall")
              }}</a>
            </Button>
            <Button size="lg" variant="outline" class="text-base font-semibold" as-child>
              <a :href="REPOSITORY">{{ t("blockSkin.introGithub") }}</a>
            </Button>
          </div>
          <div class="mt-6 flex max-w-2xl items-center gap-2 rounded-md bg-surface-subtle py-1.5 pl-4 pr-1.5">
            <code class="min-w-0 flex-1 truncate text-[13px]">{{ COMMAND }}</code>
            <Button variant="ghost" size="sm" class="shrink-0" @click="copy">
              {{ copied ? t("blockSkin.introCopied") : t("blockSkin.introCopy") }}
            </Button>
          </div>
        </div>

        <!-- 글자 블록이 한 번 쌓이고 멈춘다 -->
        <div
          class="hub-blocks grid grid-cols-4 lg:w-[27rem] lg:grid-cols-2 xl:w-[31rem]"
          aria-hidden="true"
        >
          <span
            v-for="(letter, index) in ['N', 'U', 'B', 'O']"
            :key="letter"
            class="grid aspect-square place-items-center leading-none"
            :style="{
              background: `var(--block-${index + 1}, var(--primary))`,
              color: `var(--block-${index + 1}-on, var(--primary-foreground))`,
              animationDelay: `${[240, 360, 0, 120][index]}ms`,
            }"
            >{{ letter }}</span
          >
        </div>
      </section>
    </template>
  </BlockHome>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import BlockHome from "../nubo-block-home/Home.vue"

defineOptions({ name: "NuboBlockHubHome" })

const REPOSITORY = "https://github.com/sirini/nubo"
const COMMAND = `git clone ${REPOSITORY}.git && cd nubo && ./bin/nubo setup`

const { t } = useI18n()
const copied = ref(false)

const copy = async () => {
  try {
    await navigator.clipboard.writeText(COMMAND)
    copied.value = true
    window.setTimeout(() => (copied.value = false), 1600)
  } catch {
    toast(t("board.copyCodeFailed"))
  }
}
</script>

<style scoped>
.hub-blocks > span {
  font-family: var(--font-display, inherit);
  font-weight: 600;
  font-size: clamp(3.5rem, 11vw, 8.5rem);
  animation: hub-stack 420ms cubic-bezier(0.2, 0.9, 0.3, 1) backwards;
}
@keyframes hub-stack {
  from {
    transform: translateY(-120%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .hub-blocks > span {
    animation: none;
  }
}
</style>
