<template>
  <main
    class="flex min-h-svh items-center justify-center bg-background px-5 py-12 text-foreground sm:px-8"
  >
    <section
      aria-labelledby="minimal-error-title"
      class="w-full max-w-md rounded-xl border border-border/80 bg-card p-8 sm:p-10"
    >
      <div class="mb-8 flex items-center justify-between border-b border-border/70 pb-5">
        <span class="nubo-kicker">Error</span>
        <span class="font-mono text-sm font-medium tabular-nums text-muted-foreground">
          {{ statusCode }}
        </span>
      </div>

      <h1 id="minimal-error-title" class="nubo-page-title">
        {{ title }}
      </h1>
      <p class="mt-3 text-sm leading-7 text-muted-foreground">
        {{ description }}
      </p>

      <div class="mt-8 flex items-center gap-2.5 pt-2">
        <Button size="sm" class="h-9 gap-1.5 px-4" @click="clearError({ redirect: '/' })">
          <ArrowLeftIcon class="size-4" aria-hidden="true" />
          홈으로 돌아가기
        </Button>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { ArrowLeftIcon } from "lucide-vue-next"

defineOptions({ name: "NuboMinimalErrorPage" })

const error = useError()
const statusCode = computed(() => error.value?.statusCode || 404)
const title = computed(() => {
  if (statusCode.value === 404) return "페이지를 찾을 수 없습니다"
  if (statusCode.value === 403) return "접근 권한이 없습니다"
  return "페이지를 불러오지 못했습니다"
})
const description = computed(() => {
  if (statusCode.value === 404) {
    return "주소가 변경되었거나 삭제된 페이지일 수 있습니다. 첫 화면에서 최신 사진과 글을 살펴보세요."
  }
  if (statusCode.value === 403) {
    return "열람 권한이 없거나 공개 범위가 변경된 페이지입니다. 첫 화면으로 돌아가 다른 글을 확인해 보세요."
  }
  return "일시적인 문제로 화면을 준비하지 못했습니다. 잠시 후 다시 시도해 주세요."
})
</script>
