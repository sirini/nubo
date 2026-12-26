<template>
  <article class="space-y-3 p-5 text-sm leading-6">
    <header class="flex items-start gap-3">
      <template v-if="showItem">
        <ItemThumb :image="review.item.image" class="size-11" />
        <div class="min-w-0 flex-1">
          <h3 class="break-words font-semibold">
            <span v-if="review.pending">{{ itemTitle(review.item) }}</span>
            <NuxtLink v-else :to="`/item/${review.item.slug}`" class="underline-offset-4 hover:underline">{{ itemTitle(review.item) }}</NuxtLink>
          </h3>
          <p class="nubo-meta">
            {{ facts }}<template v-if="showWriter">, <NuxtLink :to="`/user/${review.writer.uid}`" class="hover:underline">{{ writer }}</NuxtLink> <UserMemo :user="review.writer" /></template>
          </p>
          <p v-if="review.pending" class="nubo-meta">{{ t("itemReview.pending") }}</p>
        </div>
      </template>
      <template v-else>
        <Avatar class="size-9">
          <AvatarImage :src="review.writer.profile" :alt="writer" />
          <AvatarFallback>{{ writer.charAt(0) }}</AvatarFallback>
        </Avatar>
        <div class="min-w-0 flex-1">
          <h3 class="font-semibold">
            <NuxtLink :to="`/user/${review.writer.uid}`" class="underline-offset-4 hover:underline">{{ writer }}</NuxtLink>
            <UserMemo :user="review.writer" class="ml-1" />
          </h3>
          <p class="nubo-meta">{{ facts }}</p>
        </div>
      </template>
      <p v-if="satisfaction" class="shrink-0 rounded-md border border-border/80 px-2 py-0.5 text-xs font-medium">{{ satisfaction }}</p>
    </header>

    <dl v-if="review.detail || review.answers.length" class="flex flex-wrap gap-x-5 gap-y-1">
      <div v-for="answer in review.answers" :key="answer.name" class="flex gap-2">
        <dt class="text-muted-foreground">{{ recoverChars(answer.name) }}</dt>
        <dd>{{ answer.options.map(recoverChars).join(", ") }}</dd>
      </div>
      <div v-if="review.detail" class="flex gap-2">
        <dt class="shrink-0 text-muted-foreground">{{ t("itemReview.detailShort") }}</dt>
        <dd class="min-w-0 break-words">{{ recoverChars(review.detail) }}</dd>
      </div>
    </dl>

    <dl v-if="texts.length" class="space-y-2.5">
      <div v-for="[label, text] in texts" :key="label">
        <dt class="text-xs font-medium text-muted-foreground">{{ label }}</dt>
        <dd class="whitespace-pre-line break-words">{{ recoverChars(text) }}</dd>
      </div>
    </dl>

    <footer v-if="mine || canRemove || auth.isLoggedIn" class="-mb-2 flex justify-end">
      <Button v-if="mine" type="button" variant="ghost" size="sm" class="h-8 text-xs" @click="emit('edit')">{{ t("common.edit") }}</Button>
      <Button v-if="canRemove" type="button" variant="ghost" size="sm" class="h-8 text-xs text-destructive" @click="emit('remove')">{{ t("common.delete") }}</Button>
      <ReportButton :target-type="REPORT_TARGET.ITEM_REVIEW" :target-uid="review.uid" :owner-uid="review.writer.uid" />
    </footer>
  </article>
</template>

<script setup lang="ts">
import ReportButton from "~/components/moderation/ReportButton.vue"
import { ITEM_REVIEW_STATUS, type ItemReview } from "~/types/item"
import { REPORT_TARGET } from "~/types/moderation"
import { formatBought, itemTitle, satisfactionKeys } from "~/utils/item"
import ItemThumb from "./ItemThumb.vue"

// showItem이면 아이템 이름을, 아니면 쓴 회원을 앞에 보여 준다.
const props = defineProps<{ review: ItemReview; showItem?: boolean; showWriter?: boolean }>()
const emit = defineEmits<{ edit: []; remove: [] }>()
const { t, locale } = useI18n()
const auth = useAuthStore()
const writer = computed(() => recoverChars(props.review.writer.name))
const mine = computed(() => auth.isLoggedIn && props.review.writer.uid === auth.user.uid)
// GOAPI와 같이 쓴 회원과 최고 관리자만 지울 수 있다.
const canRemove = computed(() => mine.value || auth.user.uid === 1)
const satisfaction = computed(() => {
  const key = satisfactionKeys[props.review.satisfaction - 1]
  return key ? t(key) : ""
})
const facts = computed(() =>
  [
    t(props.review.status === ITEM_REVIEW_STATUS.USING ? "itemReview.using" : "itemReview.past"),
    props.review.bought && t("itemReview.boughtAt", { date: formatBought(props.review.bought, locale.value) }),
  ].filter(Boolean).join(", "),
)
const texts = computed(() =>
  (
    [
      [t("itemReview.reason"), props.review.reason],
      [t("itemReview.good"), props.review.good],
      [t("itemReview.bad"), props.review.bad],
    ] as const
  ).filter(([, text]) => text),
)
</script>
