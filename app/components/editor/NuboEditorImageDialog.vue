<template>
  <Dialog v-model:open="isImageUploadDialog">
    <DialogContent class="max-h-[90dvh] overflow-y-auto p-4 sm:max-w-2xl">
      <DialogHeader>
        <DialogTitle>{{ t("editor.imageDialogTitle") }}</DialogTitle>
        <DialogDescription v-if="isLoggedIn">
          <p>{{ t("editor.imageDialogDesc1") }}</p>
          <p>{{ t("editor.imageDialogDesc2", { size: imageSizeLimit.contentInsert }) }}</p>
        </DialogDescription>
        <DialogDescription v-else>
          <p>{{ t("editor.loginRequired") }}</p>
        </DialogDescription>
      </DialogHeader>
      <Tabs default-value="upload">
        <TabsList class="grid w-full mb-3" :class="config.anonymous ? 'grid-cols-2' : 'grid-cols-3'">
          <TabsTrigger value="upload" class="cursor-pointer">{{ t("editor.tabUpload") }}</TabsTrigger>
          <TabsTrigger
            v-if="!config.anonymous"
            value="library"
            class="cursor-pointer"
            :disabled="!isLoggedIn"
            >{{ t("photoLibrary.title") }}</TabsTrigger
          >
          <TabsTrigger value="link" class="cursor-pointer">{{ t("editor.tabAddUrl") }}</TabsTrigger>
        </TabsList>

        <TabsContent value="upload">
          <Card class="p-0">
            <CardContent class="flex p-3 items-center gap-2">
              <Input
                type="file"
                accept="image/*"
                multiple
                :disabled="!isLoggedIn"
                @change="changeSelectedImages"
              />
              <Button
                type="button"
                :variant="previewInsertImages.length > 0 ? 'default' : 'outline'"
                :disabled="isUploading || !isLoggedIn"
                class="text-foreground cursor-pointer flex items-center gap-2"
                @click="upload"
              >
                <Spinner v-if="isUploading" />
                {{ t("editor.upload") }}
              </Button>
            </CardContent>
            <CardContent v-show="previewInsertImages.length > 0" class="grid grid-cols-3 p-3 gap-2 sm:grid-cols-5">
              <div v-for="(url, index) in previewInsertImages" :key="url" class="space-y-1.5">
                <img
                  :src="url"
                  alt="Preview image"
                  class="w-full object-cover rounded-xl aspect-square"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  class="h-7 w-full px-2 text-xs"
                  :disabled="isUploading"
                  @click="editSelectedImage(index)"
                >
                  <CropIcon class="size-3.5" />{{ t("photo.edit") }}
                </Button>
              </div>
            </CardContent>
            <CardContent v-if="previewInsertImages.length > 1" class="px-3 pb-3">
              <label class="inline-flex cursor-pointer items-center gap-2 text-sm">
                <Checkbox v-model="row" />{{ t("photoLibrary.row") }}
              </label>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent v-if="!config.anonymous" value="library">
          <PhotoLibrary @insert="insertFromLibrary" />
        </TabsContent>

        <TabsContent value="link">
          <Card class="p-0">
            <CardContent class="flex p-3 items-center gap-2">
              <Input
                v-model="imageUrl"
                type="text"
                placeholder="https://example.com/path/image.jpg"
              />
              <Button
                type="button"
                class="text-foreground cursor-pointer"
                :disabled="!isLoggedIn || !imageUrl.trim()"
                @click="insertUrl"
                >{{ t("board.addTag") }}</Button
              >
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { CropIcon } from "lucide-vue-next"
import { useNuboEditorContext } from "~/providers/contexts/editor"
import { useNuboWriteContext } from "~/providers/contexts/write"
import type { BodyPhoto } from "~/utils/photoPixels"
import PhotoLibrary from "./PhotoLibrary.vue"

const { t } = useI18n()

const { config, imageSizeLimit, isImageUploadDialog, isUploading, previewInsertImages, uploadingImages, insertImageToEditor, insertPhotos } =
  useNuboEditorContext()
const { isLoggedIn, changeSelectedImages, editSelectedImage } = useNuboWriteContext()

const row = ref(false)
const imageUrl = ref("")

const upload = async () => {
  await uploadingImages(row.value)
  row.value = false
}
const insertFromLibrary = (photos: BodyPhoto[], side: boolean) => {
  isImageUploadDialog.value = false
  insertPhotos(photos, side)
}
const insertUrl = () => {
  insertImageToEditor(imageUrl.value.trim())
  imageUrl.value = ""
  isImageUploadDialog.value = false
}
</script>
