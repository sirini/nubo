<template>
  <details class="group rounded-xl border border-border/80 bg-card" :open="open">
    <summary class="cursor-pointer px-5 py-4 text-sm font-semibold">{{ t("adminItem.guideTitle") }}</summary>
    <div class="space-y-5 border-t border-border/70 px-5 py-5 text-sm leading-6">
      <ol class="grid gap-5 lg:grid-cols-3">
        <li v-for="(step, index) in steps" :key="step.title">
          <p class="font-medium">{{ index + 1 }}. {{ t(step.title) }}</p>
          <p class="mt-1 text-muted-foreground">{{ t(step.desc) }}</p>
        </li>
      </ol>
      <div>
        <h4 class="font-medium">{{ t("adminItem.exampleTitle") }}</h4>
        <div class="mt-2 overflow-x-auto rounded-lg border border-border/70">
          <table class="w-full min-w-[40rem] text-left">
            <thead class="bg-surface text-xs text-muted-foreground">
              <tr>
                <th v-for="head in heads" :key="head" scope="col" class="px-3 py-2 font-medium">{{ t(head) }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border/70">
              <tr v-for="(row, index) in examples" :key="index" class="align-top">
                <td v-for="cell in row" :key="cell" class="px-3 py-2">{{ t(cell) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <p class="rounded-lg border border-border/70 bg-surface/60 px-4 py-3">{{ t("adminItem.guideMistake") }}</p>
    </div>
  </details>
</template>

<script setup lang="ts">
import type { MessageKey } from "~/locales"

defineProps<{ open: boolean }>()
const { t } = useI18n()
const steps: { title: MessageKey; desc: MessageKey }[] = [
  { title: "adminItem.step1Title", desc: "adminItem.step1Desc" },
  { title: "adminItem.step2Title", desc: "adminItem.step2Desc" },
  { title: "adminItem.step3Title", desc: "adminItem.step3Desc" },
]
const heads: MessageKey[] = ["adminItem.headKind", "adminItem.headFields", "adminItem.headItem", "adminItem.headValues"]
const examples: MessageKey[][] = [
  ["adminItem.ex1Kind", "adminItem.ex1Fields", "adminItem.ex1Item", "adminItem.ex1Values"],
  ["adminItem.ex2Kind", "adminItem.ex2Fields", "adminItem.ex2Item", "adminItem.ex2Values"],
  ["adminItem.ex3Kind", "adminItem.ex3Fields", "adminItem.ex3Item", "adminItem.ex3Values"],
]
</script>
