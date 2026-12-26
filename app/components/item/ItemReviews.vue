<template>
  <ItemReviewFeed :filter="{ itemUid: item.uid }">
    <template #header="{ summary, write }">
      <div class="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 class="nubo-section-title">{{ t("itemReview.title") }} <span v-if="summary.count" class="nubo-meta ml-1">{{ num(summary.count) }}</span></h2>
          <p v-if="summary.count" class="mt-1 text-sm text-muted-foreground">
            {{ t("itemReview.summary", { count: summary.count, using: summary.using }) }}
            <template v-if="summary.rated">{{ t("itemReview.average", { average: summary.average.toFixed(1) }) }}</template>
          </p>
        </div>
        <Button type="button" size="sm" @click="write(item)">{{ t("itemReview.write") }}</Button>
      </div>
      <dl v-if="summary.answers.length" class="mb-4 space-y-1 text-sm">
        <div v-for="[question, answers] in groupAnswers(summary.answers)" :key="question" class="flex gap-3">
          <dt class="shrink-0 text-muted-foreground">{{ recoverChars(question) }}</dt>
          <dd>{{ answers.map((answer) => `${recoverChars(answer.answer)} ${answer.count}`).join(", ") }}</dd>
        </div>
      </dl>
    </template>
    <template #empty>
      <p class="rounded-xl border border-dashed border-border/80 px-5 py-10 text-center text-sm leading-6 text-muted-foreground">{{ t("itemReview.first") }}</p>
    </template>
  </ItemReviewFeed>
</template>

<script setup lang="ts">
import type { ItemReviewListResult, ItemReviewTarget } from "~/types/item"
import ItemReviewFeed from "./ItemReviewFeed.vue"

defineProps<{ item: ItemReviewTarget }>()
const { t } = useI18n()
type AnswerCount = ItemReviewListResult["summary"]["answers"][number]

// 질문마다 많이 고른 답부터 보여 준다.
const groupAnswers = (answers: AnswerCount[]) => {
  const groups = new Map<string, AnswerCount[]>()
  for (const answer of answers) groups.set(answer.question, [...(groups.get(answer.question) ?? []), answer])
  return [...groups].map(([question, list]) => [question, list.sort((a, b) => b.count - a.count)] as const)
}
</script>
