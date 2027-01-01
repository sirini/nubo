<template>
  <Dialog v-model:open="isImageUploadDialog">
    <DialogContent class="w-100 p-4">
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
            value="db"
            class="cursor-pointer"
            :disabled="!isLoggedIn"
            @click="loadInsertedImages({ reset: true })"
            >{{ t("editor.tabPreviousUploads") }}</TabsTrigger
          >
          <TabsTrigger value="link" class="cursor-pointer">{{ t("editor.tabAddUrl") }}</TabsTrigger>
        </TabsList>

        <TabsContent value="upload">
          <Card class="p-0">
            <CardContent class="flex p-3 max-w-sm items-center gap-2">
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
                @click="uploadingImages"
              >
                <Spinner v-if="isUploading" />
                {{ t("editor.upload") }}
              </Button>
            </CardContent>
            <CardContent v-show="previewInsertImages.length > 0" class="grid grid-cols-3 p-3 gap-2">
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
          </Card>
        </TabsContent>

        <TabsContent value="db">
          <Card class="p-0">
            <CardContent v-if="insertedImages.length > 0" class="grid grid-cols-3 p-3 gap-2">
              <div
                v-for="(url, index) in insertedImages"
                :key="index"
                class="cursor-pointer relative"
                :disabled="!isLoggedIn"
                @click="insertImageToEditor(url.name)"
              >
                <img
                  :src="smallBodyPhoto(url.name)"
                  alt="Inserted image"
                  class="h-full w-full object-cover rounded-xl aspect-square"
                />

                <CommonVTooltip :content="t('editor.deleteUploadedHint')">
                  <Trash2Icon
                    class="w-5 h-5 absolute right-2 top-2 cursor-pointer text-red-400 z-10"
                    @click.stop="deleteInsertedImage(url.uid)"
                  />
                </CommonVTooltip>
              </div>
            </CardContent>
            <CardContent
              v-else
              class="flex flex-col items-center justify-center py-6 text-muted-foreground text-sm"
            >
              <ImageOffIcon class="w-8 h-8 mb-2 opacity-70" />
              <p>{{ t("editor.noUploadedImages") }}</p>
            </CardContent>
            <Button
              variant="link"
              class="w-full rounded-t-none cursor-pointer bg-accent/30"
              @click="loadInsertedImages()"
              >{{ t("editor.loadPreviousImages", { count: insertedImageResult?.totalImageCount ?? 0 }) }}</Button
            >
          </Card>
        </TabsContent>

        <TabsContent value="link">
          <Card class="p-0">
            <CardContent class="flex p-3 max-w-sm items-center gap-2">
              <Input
                v-model="imageUrl"
                type="text"
                placeholder="https://example.com/path/image.jpg"
              />
              <Button
                type="button"
                class="text-foreground cursor-pointer"
                :disabled="!isLoggedIn"
                @click="insertImageToEditor(imageUrl)"
                >{{ t("board.addTag") }}</Button
              >
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      <DialogFooter>
        <DialogClose as-child class="inline-flex">
          <Button
            class="w-full cursor-pointer"
            type="button"
            variant="outline"
            @click="isImageUploadDialog = false"
            >{{ t("common.close") }}</Button
          >
        </DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { CropIcon, ImageOffIcon, Trash2Icon } from "lucide-vue-next"
import { useNuboEditorContext } from "~/providers/contexts/editor"
import { useNuboWriteContext } from "~/providers/contexts/write"

const { t } = useI18n()

const {
  config,
  imageSizeLimit,
  isImageUploadDialog,
  isUploading,
  previewInsertImages,
  insertedImages,
  insertedImageResult,
  imageUrl,
  loadInsertedImages,
  uploadingImages,
  insertImageToEditor,
  deleteInsertedImage,
} = useNuboEditorContext()

const { isLoggedIn, changeSelectedImages, editSelectedImage } = useNuboWriteContext()
</script>
