<template>
  <component :is="icon" aria-hidden="true" />
</template>

<script setup lang="ts">
import {
  ApertureIcon,
  AwardIcon,
  CameraIcon,
  CrownIcon,
  FlameIcon,
  HeartIcon,
  MedalIcon,
  MessageCircleIcon,
  NotebookPenIcon,
  RibbonIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
  TagIcon,
  TrophyIcon,
} from "lucide-vue-next"

const props = defineProps<{ badge: { iconKey: string } }>()

const icons = {
  aperture: ApertureIcon,
  award: AwardIcon,
  camera: CameraIcon,
  crown: CrownIcon,
  flame: FlameIcon,
  heart: HeartIcon,
  medal: MedalIcon,
  "message-circle": MessageCircleIcon,
  "notebook-pen": NotebookPenIcon,
  ribbon: RibbonIcon,
  "shield-check": ShieldCheckIcon,
  sparkles: SparklesIcon,
  star: StarIcon,
  tag: TagIcon,
  trophy: TrophyIcon,
} as const

const icon = computed(() => icons[props.badge.iconKey as keyof typeof icons] ?? AwardIcon)
</script>
