<template>
  <section v-if="posts.length" aria-labelledby="nubo-spotlight-title">
    <h2 id="nubo-spotlight-title" class="nubo-section-title mb-3">{{ t("followup.sectionTitle") }}</h2>
    <ul class="grid gap-3" :class="posts.length > 1 ? 'md:grid-cols-2' : ''">
      <li v-for="post in posts" :key="post.uid">
        <NuxtLink
          :to="`/board/${post.id}/${post.uid}`"
          class="group flex h-full items-center gap-4 rounded-xl border border-border/80 bg-card p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <img v-if="post.cover" v-bind="coverImage(post.cover, '4rem')" alt="" loading="lazy" class="size-16 shrink-0 rounded-md bg-media object-cover" />
          <span class="min-w-0">
            <span class="line-clamp-2 font-medium leading-snug group-hover:underline">{{ recoverChars(post.title) }}</span>
            <span class="nubo-meta mt-1 block truncate">{{ recoverChars(post.writer.name) }} · {{ date(post.submitted) }}</span>
          </span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import type { Resp } from "~/types/common"
import type { HomePostItem } from "~/types/home"

const { t } = useI18n()
const config = useRuntimeConfig()
// 이 기능을 모르는 이전 GOAPI에서는 오류가 나므로 아무것도 보여 주지 않는다. 화면 이동을 막지 않도록 기다리지 않는다.
const { data } = useFetch<Resp<HomePostItem[]>>("/home/spotlight", { baseURL: config.public.apiBase })
const posts = computed(() => (data.value?.success ? (data.value.result ?? []) : []))
</script>
