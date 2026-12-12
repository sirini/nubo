<template>
  <Dialog v-model:open="isAddLinkDialog">
    <DialogContent class="w-100 p-4">
      <DialogHeader>
        <DialogTitle>{{ t("editor.addLink") }}</DialogTitle>
        <DialogDescription>
          <p>{{ t("editor.linkDialogDesc") }}</p>
        </DialogDescription>
      </DialogHeader>

      <Card class="p-0">
        <CardContent class="flex p-3 max-w-sm items-center gap-2">
          <Input v-model="url" type="url" placeholder="https://example.com/sample/url" />
          <Button v-if="url.length > 0" type="button" variant="secondary" @click="setLink(url)"
            >{{ t("board.addTag") }}</Button
          >
          <Button v-else type="button" variant="destructive" @click="setLink(url)">{{ t("editor.remove") }}</Button>
        </CardContent>
      </Card>

      <DialogFooter>
        <DialogClose as-child class="inline-flex">
          <Button
            class="w-full cursor-pointer"
            type="button"
            variant="outline"
            @click="isAddLinkDialog = false"
            >{{ t("common.close") }}</Button
          >
        </DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { useNuboEditorContext } from "~/providers/contexts/editor"

const { t } = useI18n()
const url = ref<string>("")
const { isAddLinkDialog, setLink } = useNuboEditorContext()
</script>
