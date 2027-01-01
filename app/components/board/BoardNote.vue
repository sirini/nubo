<template>
  <!-- 어떤 스킨을 써도 게시판 위아래에 같은 모양으로 붙는다. -->
  <div v-if="html" class="mx-auto w-full max-w-5xl px-4 py-4 sm:px-6">
    <!-- eslint-disable-next-line vue/no-v-html -- 관리자가 쓴 안내 글도 useSanitize()로 정제한다. -->
    <div class="nubo text-sm leading-7 text-foreground/90" v-html="html"></div>
  </div>
</template>

<script setup lang="ts">
import "~/assets/css/editor.scss"

const props = defineProps<{ content?: string }>()
const { sanitize } = useSanitize()
const html = computed(() => (props.content ? sanitize(props.content) : ""))
</script>
