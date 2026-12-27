<template>
  <component :is="selectedSkin" kind="disclaimer" />
</template>

<script setup lang="ts">
// 약관, 개인정보처리방침, 면책 고지는 모두 정책 스킨이 그린다. 스킨은 `kind`로 어느 문서인지 받는다.
const { settings } = useSkins()
const modules = import.meta.glob("~/skins/*/Privacy.vue")
const selectedSkin = getSkin(modules, () => settings.value.privacy, "nubo-minimal-privacy")
</script>
