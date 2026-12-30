<template>
  <Card>
    <CardHeader>
      <div class="flex flex-wrap gap-1.5">
        <Button v-for="entry in kinds" :key="entry.kind" type="button" size="sm" class="h-8 gap-1.5" :variant="kind === entry.kind ? 'default' : 'outline'" :aria-pressed="kind === entry.kind" @click="kind = entry.kind">
          <component :is="entry.icon" class="size-3.5" />{{ entry.label }}
        </Button>
      </div>
      <CardDescription>{{ t(isMe ? "feed.mineDesc" : "feed.memberDesc") }}</CardDescription>
    </CardHeader>
    <CardContent>
      <p v-if="!lists[kind]" class="py-14 text-center text-sm text-muted-foreground">{{ failure || t("common.loading") }}</p>
      <FeedList v-else :key="`${profileUser.uid}-${kind}`" :kind="kind" :first="lists[kind]!" :user-uid="profileUser.uid" />
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { MessageCircleIcon, NotepadTextIcon } from "lucide-vue-next"
import FeedList from "~/components/feed/FeedList.vue"
import { useNuboProfileContext } from "~/providers/contexts/profile"
import type { FeedKind, FeedList as Feed } from "~/types/feed"

const { t } = useI18n()
const { isMe, profileUser } = useNuboProfileContext()
const { loadFeed } = usePostTools()
const kind = ref<FeedKind>("posts")
const lists = ref<Partial<Record<FeedKind, Feed>>>({})
const failure = ref("")
const kinds = computed(() => [
  { kind: "posts" as const, label: t("feed.posts"), icon: NotepadTextIcon },
  { kind: "comments" as const, label: t("feed.comments"), icon: MessageCircleIcon },
])

const load = async () => {
  const uid = profileUser.value.uid
  const wanted = kind.value
  if (!uid || lists.value[wanted]) return
  failure.value = ""
  try {
    const response = await loadFeed(wanted, uid, 0)
    if (uid !== profileUser.value.uid) return
    if (response.success) lists.value[wanted] = response.result
    else failure.value = apiErrorText(response.error, t)
  } catch (e) {
    failure.value = apiErrorText(e, t)
  }
}
onMounted(load)
watch(kind, load)
watch(() => profileUser.value.uid, () => {
  lists.value = {}
  void load()
})
</script>
