<template>
  <section class="space-y-5 p-4 sm:p-6">
    <div>
      <h1 class="text-xl font-semibold">사이트 꾸미기</h1>
      <p class="mt-1 text-sm leading-6 text-muted-foreground">모든 방문자에게 보이는 공지 창, 메뉴, 소개 같은 화면을 정합니다.</p>
    </div>
    <ClientOnly>
      <Tabs default-value="popups">
        <TabsList class="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="popups">공지 창</TabsTrigger>
          <TabsTrigger value="menu">메뉴</TabsTrigger>
          <TabsTrigger value="pages">고정 화면</TabsTrigger>
        </TabsList>
        <TabsContent value="popups" class="pt-4"><SitePopups /></TabsContent>
        <TabsContent value="menu" class="pt-4"><SiteMenuEditor /></TabsContent>
        <TabsContent value="pages" class="pt-4"><SitePages /></TabsContent>
      </Tabs>
    </ClientOnly>
  </section>
</template>

<script setup lang="ts">
import { nuboEditorKey } from "~/providers/contexts/editor"
import { nuboWriteKey } from "~/providers/contexts/write"
import { useEditorProvider } from "~/providers/editor"
import { useWriteProvider } from "~/providers/write"
import SiteMenuEditor from "./components/SiteMenuEditor.vue"
import SitePages from "./components/SitePages.vue"
import SitePopups from "./components/SitePopups.vue"

defineOptions({ name: "NuboAdminSite" })
// 글쓰기 화면과 같은 편집기를 쓴다. 그림 넣기 창이 글쓰기 쪽 값도 읽는다.
provide(nuboEditorKey, useEditorProvider())
provide(nuboWriteKey, useWriteProvider())
</script>
