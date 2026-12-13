<template>
  <div class="space-y-6 p-5 sm:p-6">
    <div class="space-y-1">
      <h2 class="text-base font-semibold tracking-[-0.02em] text-foreground">
        {{ t("admin.menuSkin") }}
      </h2>
      <p class="text-xs leading-relaxed text-muted-foreground">
        {{ t("admin.skinDesc") }}
      </p>
    </div>

    <div
      v-if="manifestIssues.length"
      class="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-xs"
    >
      <p class="font-semibold text-foreground">{{ t("admin.skinManifestError") }}</p>
      <ul class="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
        <li v-for="issue in manifestIssues" :key="issue">{{ issue }}</li>
      </ul>
    </div>

    <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="item in skinCategories"
        :key="item.id"
        class="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-5"
      >
        <div class="space-y-1">
          <h3 class="text-sm font-semibold text-foreground">{{ item.name }}</h3>
          <p class="text-xs text-muted-foreground">{{ item.desc }}</p>
        </div>

        <div class="mt-4 space-y-3">
          <Select v-model="selected[item.id]">
            <SelectTrigger class="h-9 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="skin in skinsFor(item.id)" :key="skin.key" :value="skin.key">
                {{ skin.name }} ({{ skin.key }})
              </SelectItem>
            </SelectContent>
          </Select>

          <Button
            class="w-full cursor-pointer text-xs"
            size="sm"
            variant="outline"
            :disabled="selected[item.id] === settings[item.id]"
            @click="applySkin(item.id)"
          >
            {{ t("admin.skinApply") }}
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"
import type { AdminSkinType } from "~/types/admin"

defineOptions({ name: "NuboMinimalAdminSkin" })

const { t } = useI18n()
const { settings, installed, manifestIssues, loadSettings } = useSkins()
const { reqPut } = useApi()

await loadSettings()

const skinCategories = computed<{ id: AdminSkinType; name: string; desc: string }[]>(() => [
  { id: "layout", name: t("admin.skinLayout"), desc: t("admin.skinLayoutDesc") },
  { id: "home", name: t("admin.skinHome"), desc: t("admin.skinHomeDesc") },
  { id: "board", name: t("admin.skinBoard"), desc: t("admin.skinBoardDesc") },
  { id: "profile", name: t("admin.skinProfile"), desc: t("admin.skinProfileDesc") },
  { id: "login", name: t("admin.skinLogin"), desc: t("admin.skinLoginDesc") },
  { id: "privacy", name: t("admin.skinPrivacy"), desc: t("admin.skinPrivacyDesc") },
  { id: "error", name: t("admin.skinError"), desc: t("admin.skinErrorDesc") },
  { id: "admin", name: t("admin.skinAdmin"), desc: t("admin.skinAdminDesc") },
])

const selected = reactive<Record<AdminSkinType, string>>({
  layout: settings.value.layout,
  home: settings.value.home,
  admin: settings.value.admin,
  login: settings.value.login,
  profile: settings.value.profile,
  privacy: settings.value.privacy,
  error: settings.value.error,
  board: settings.value.board,
})

watch(
  settings,
  (next) => {
    for (const key of Object.keys(selected) as AdminSkinType[]) {
      selected[key] = next[key]
    }
  },
  { deep: true },
)

const skinsFor = (type: AdminSkinType) => installed.value.filter((skin) => skin.type === type)

const applySkin = async (type: AdminSkinType) => {
  const skinKey = selected[type]
  const resp = await reqPut<{ success: boolean; error: string }>("/admin/skin/setting", {
    type,
    skinKey,
  })
  if (!resp.success) {
    toast.error(resp.error || t("admin.skinApplyFailed"))
    return
  }
  settings.value[type] = skinKey
  toast.success(t("admin.skinApplied"))
}
</script>
