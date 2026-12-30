<template>
  <!-- 누가 반응했는지는 글쓴이와 게시판 관리자만 볼 수 있다. -->
  <Sheet v-if="canSee" v-model:open="isOpen">
    <SheetTrigger as-child>
      <Button type="button" variant="ghost" size="sm" class="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground">
        <UsersIcon class="size-3.5" /> {{ t("reactors.action") }}
      </Button>
    </SheetTrigger>
    <SheetContent class="flex w-full flex-col gap-0 sm:max-w-sm">
      <SheetHeader>
        <SheetTitle>{{ t("reactors.title") }}</SheetTitle>
        <SheetDescription>{{ t("reactors.desc") }}</SheetDescription>
      </SheetHeader>
      <p v-if="message" class="px-4 py-10 text-center text-sm text-muted-foreground">{{ message }}</p>
      <template v-else-if="list">
        <ul class="min-h-0 flex-1 divide-y divide-border/70 overflow-y-auto px-4">
          <li v-for="item in list.items" :key="item.uid">
            <NuxtLink :to="`/user/${item.uid}`" class="flex min-h-12 items-center gap-3 py-2 text-sm hover:underline">
              <span class="text-lg" role="img" :aria-label="t(`reaction.${item.reaction}`)">{{ REACTION_ICONS[item.reaction] }}</span>
              <span class="min-w-0 flex-1 truncate">{{ recoverChars(item.name) }}</span>
              <span class="nubo-meta shrink-0">{{ date(item.timestamp) }}</span>
            </NuxtLink>
          </li>
        </ul>
        <p v-if="list.total > list.items.length" class="nubo-meta border-t border-border/70 p-4 text-center">{{ t("reactors.more", { shown: list.items.length, total: list.total }) }}</p>
      </template>
    </SheetContent>
  </Sheet>
</template>

<script setup lang="ts">
import { UsersIcon } from "lucide-vue-next"
import { useNuboViewContext } from "~/providers/contexts/view"
import type { PostReactorList } from "~/types/feed"
import { REACTIONS, REACTION_ICONS } from "~/types/reaction"

const { t } = useI18n()
const { config, isAdmin, isWriter, view } = useNuboViewContext()
const { loadReactors } = usePostTools()
const isOpen = ref(false)
const list = ref<PostReactorList | null>(null)
const failure = ref("")
const canSee = computed(() => (isWriter.value || isAdmin.value) && REACTIONS.some((item) => view.value.post.reactions?.[item] > 0))
const message = computed(() => failure.value || (!list.value ? t("common.loading") : list.value.items.length ? "" : t("reactors.empty")))

watch(isOpen, async (open) => {
  if (!open) return
  list.value = null
  failure.value = ""
  try {
    const response = await loadReactors(config.value.uid, view.value.post.uid)
    if (response.success) list.value = response.result
    else failure.value = apiErrorText(response.error, t)
  } catch (e) {
    failure.value = apiErrorText(e, t)
  }
})
</script>
