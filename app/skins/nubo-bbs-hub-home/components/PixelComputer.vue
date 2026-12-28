<template>
  <!-- 점으로 찍은 컴퓨터. 모니터 안에는 진짜 내용이 들어간다. 한 점(--p)의 크기만 바꾸면 전체가 함께 커진다. -->
  <div class="computer">
    <div class="case">
      <div class="bezel">
        <div class="screen bbs-screen"><slot></slot></div>
      </div>
      <div class="chin" aria-hidden="true">
        <span class="badge bbs-pixel">NUBO</span>
        <span class="slot-line"></span>
      </div>
    </div>
    <div class="foot" aria-hidden="true"></div>
    <svg class="keyboard" :viewBox="`0 0 ${WIDTH} 19`" shape-rendering="crispEdges" aria-hidden="true">
      <path :d="`M3 0h${WIDTH - 6}v1h1v3h1v5h1v9h-1v1h-${WIDTH - 2}v-1h-1v-9h1v-5h1v-3h1z`" class="ink" />
      <path :d="`M3 1h${WIDTH - 6}v3h1v5h1v5h-${WIDTH - 2}v-5h1v-5h1z`" class="body" />
      <path :d="`M1 14h${WIDTH - 2}v4h-${WIDTH - 2}z`" class="shade" />
      <rect v-for="key in KEYS" :key="`${key.x}-${key.y}`" :x="key.x" :y="key.y" :width="key.w" height="2" class="key" />
    </svg>
  </div>
</template>

<script setup lang="ts">
const WIDTH = 150
// 위 두 줄은 글쇠, 맨 아랫줄은 가운데 긴 글쇠
const row = (y: number, from: number, to: number) => {
  const keys = []
  for (let x = from; x + 4 <= to; x += 5) keys.push({ x, y, w: 4 })
  return keys
}
const KEYS = [...row(2, 5, 146), ...row(5, 4, 147), ...row(8, 4, 147), ...row(11, 4, 40), { x: 44, y: 11, w: 62 }, ...row(11, 110, 147)]
</script>

<style scoped>
.computer {
  --p: 3px;
  --ink: #201f1d;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
}
@media (min-width: 640px) {
  .computer {
    --p: 4px;
  }
}
/* 테두리를 네 방향 그림자로 그리면 귀퉁이의 점이 하나씩 빠져 픽셀로 깎은 모서리가 된다. */
.case {
  position: relative;
  width: calc(100% - var(--p) * 2);
  padding: calc(var(--p) * 4) calc(var(--p) * 4) 0;
  background: var(--bbs-case);
  box-shadow:
    inset var(--p) var(--p) 0 0 var(--bbs-case-light),
    inset calc(var(--p) * -1) 0 0 0 var(--bbs-case-shade),
    0 calc(var(--p) * -1) var(--ink),
    0 var(--p) var(--ink),
    calc(var(--p) * -1) 0 var(--ink),
    var(--p) 0 var(--ink);
}
.bezel {
  padding: calc(var(--p) * 2);
  background: var(--bbs-case-shade);
  box-shadow:
    0 calc(var(--p) * -1) var(--ink),
    0 var(--p) var(--bbs-case-light),
    calc(var(--p) * -1) 0 var(--ink),
    var(--p) 0 var(--bbs-case-light);
}
.screen {
  box-shadow:
    0 calc(var(--p) * -1) var(--ink),
    0 var(--p) var(--ink),
    calc(var(--p) * -1) 0 var(--ink),
    var(--p) 0 var(--ink);
}
.chin {
  display: flex;
  height: calc(var(--p) * 13);
  align-items: center;
  justify-content: space-between;
  padding: calc(var(--p) * 1) calc(var(--p) * 3) 0;
}
.badge {
  color: #201f1d;
  font-size: 11px;
  font-weight: 700;
}
:global(.dark[data-nubo-theme="bbs"] .computer .badge) {
  color: #e7e5e2;
}
.slot-line {
  width: min(38%, 11rem);
  height: calc(var(--p) * 2);
  background: var(--ink);
  box-shadow: 0 var(--p) var(--bbs-case-light);
}
.foot {
  width: 74%;
  height: calc(var(--p) * 4);
  margin-top: var(--p);
  background: var(--bbs-case-shade);
  box-shadow:
    0 var(--p) var(--ink),
    calc(var(--p) * -1) 0 var(--ink),
    var(--p) 0 var(--ink);
}
.keyboard {
  width: 92%;
  margin-top: calc(var(--p) * 4);
}
.keyboard .ink {
  fill: var(--ink);
}
.keyboard .body {
  fill: var(--bbs-case);
}
.keyboard .shade {
  fill: var(--bbs-case-shade);
}
.keyboard .key {
  fill: var(--bbs-case-light);
}
:global(.dark[data-nubo-theme="bbs"] .computer) {
  --ink: #100f0e;
}
</style>
