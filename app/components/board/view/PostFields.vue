<template>
  <!-- 게시판이 정한 추가 입력 항목. 적은 것만 본문 위에 보여 준다. -->
  <dl v-if="fields.length" class="mb-6 divide-y divide-border/70 border-y border-border/70 text-sm">
    <div v-for="field in fields" :key="field.uid" class="grid gap-x-4 gap-y-0.5 py-2.5 sm:grid-cols-[9rem_1fr]">
      <dt class="text-muted-foreground">{{ recoverChars(field.name) }}</dt>
      <dd class="min-w-0 whitespace-pre-line break-words text-foreground">
        <a v-if="field.href" :href="field.href" rel="nofollow noopener ugc" target="_blank" class="underline underline-offset-4">{{ field.text }}</a>
        <template v-else>{{ field.text }}</template>
      </dd>
    </div>
  </dl>
</template>

<script setup lang="ts">
import { useNuboViewContext } from "~/providers/contexts/view"

const { view } = useNuboViewContext()
const fields = computed(() =>
  (view.value.fields ?? []).map((field) => {
    const value = recoverChars(field.value)
    const href = field.kind === "url" && /^https?:\/\//i.test(value) ? value : field.kind === "email" ? `mailto:${value}` : ""
    return { ...field, href, text: field.kind === "checkbox" ? value.split("\n").join(", ") : value }
  }),
)
</script>
