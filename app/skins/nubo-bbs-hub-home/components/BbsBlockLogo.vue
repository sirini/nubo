<template>
  <!-- nubo 명령줄 도구의 시작 화면과 같은 블록 글자. 글자마다 아래 줄부터 떨어져 쌓인다. -->
  <svg :viewBox="`0 0 ${COLS * CELL} ${ROWS * CELL}`" role="img" :aria-label="label" class="block-logo" shape-rendering="crispEdges">
    <rect
      v-for="cell in cells"
      :key="`${cell.row}-${cell.col}`"
      :x="cell.col * CELL"
      :y="cell.row * CELL"
      :width="CELL - GAP"
      :height="CELL - GAP"
      fill="currentColor"
      :style="{ animationDelay: `${cell.delay}ms` }"
    />
  </svg>
</template>

<script setup lang="ts">
defineProps<{ label: string }>()

// tools/nubo/logo_anim.go의 nuboLogoMatrix와 같은 모양이다.
const MATRIX = [
  "##..##..##..##..#####...#####.",
  "###.##..##..##..##..##.##...##",
  "######..##..##..#####..##...##",
  "##.###..##..##..##..##.##...##",
  "##..##...####...#####...#####.",
]
const ROWS = MATRIX.length
const COLS = MATRIX[0]!.length
const CELL = 10
const GAP = 1

const cells = MATRIX.flatMap((line, row) =>
  [...line].flatMap((mark, col) =>
    mark === "#" ? [{ row, col, delay: Math.floor(col / 8) * 150 + (ROWS - 1 - row) * 70 }] : [],
  ),
)
</script>

<style scoped>
.block-logo rect {
  animation: block-drop 380ms cubic-bezier(0.3, 0.9, 0.4, 1) backwards;
}
@keyframes block-drop {
  from {
    transform: translateY(-90px);
    opacity: 0;
  }
  35% {
    opacity: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .block-logo rect {
    animation: none;
  }
}
</style>
