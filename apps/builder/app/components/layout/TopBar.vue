<script setup lang="ts">
import { Language, StringUtils } from '@kanopa/types';
import {
  CloudUpload,
  DoorOpen,
  Download,
  FileDown,
  GitCompare,
  Undo2,
} from '@lucide/vue';

const languages = Object.values(Language);
const program = useActiveProgram();
const organization = useActiveOrganization();

const { lang, completeLanguages, partialLanguages } = storeToRefs(useProgram());

function computeLink(path: string): string {
  return `/${program.value.id}/${path.startsWith('/') ? path.substring(1) : path}`;
}
</script>

<template>
  <header
    class="bg-background flex items-center justify-between px-4 py-4 gap-12 border-b"
  >
    <nav class="flex items-center gap-1">
      <UiDropdownMenu>
        <UiDropdownMenuTrigger as-child>
          <UiButton
            size="sm"
            variant="ghost"
          >
            {{ $t("navigation.file.label") }}
          </UiButton>
        </UiDropdownMenuTrigger>
        <UiDropdownMenuContent align="start">
          <UiDropdownMenuGroup>
            <NuxtLink
              :to="`${StringUtils.replace(useRuntimeConfig().public.apps.admin, { alias: organization.alias })}/programs/${program.id}`"
              external
            >
              <UiDropdownMenuItem>
                <DoorOpen />
                {{ $t("common.buttons.close") }}
              </UiDropdownMenuItem>
            </NuxtLink>
          </UiDropdownMenuGroup>
          <UiDropdownMenuSeparator />

          <UiDropdownMenuGroup>
            <UiDropdownMenuItem disabled>
              <CloudUpload />
              {{ $t("header.publish", { version: program.nextVersionNumber }) }}
            </UiDropdownMenuItem>
            <UiDropdownMenuItem disabled>
              <GitCompare />
              {{ $t("navigation.file.version.compare") }}
            </UiDropdownMenuItem>
            <UiDropdownMenuItem disabled>
              <Undo2 />
              {{ $t("navigation.file.version.rollback") }}
            </UiDropdownMenuItem>
          </UiDropdownMenuGroup>
          <UiDropdownMenuSeparator />

          <UiDropdownMenuGroup>
            <UiDropdownMenuItem disabled>
              <FileDown />
              {{ $t("navigation.file.download-plan") }}
            </UiDropdownMenuItem>
            <UiDropdownMenuItem disabled>
              <Download />
              {{ $t("navigation.file.export") }}
            </UiDropdownMenuItem>
          </UiDropdownMenuGroup>
        </UiDropdownMenuContent>
      </UiDropdownMenu>

      <UiButton
        variant="ghost"
        size="sm"
        as-child
      >
        <NuxtLink
          :to="computeLink('/')"
          active-class="bg-secondary text-secondary-foreground"
        >
          {{ $t("navigation.stages-and-contents") }}
        </NuxtLink>
      </UiButton>
      <UiButton
        variant="ghost"
        size="sm"
        as-child
      >
        <NuxtLink
          :to="computeLink('/badges')"
          active-class="bg-secondary text-secondary-foreground"
        >
          {{ $t("navigation.badges") }}
        </NuxtLink>
      </UiButton>
      <UiButton
        variant="ghost"
        size="sm"
        as-child
      >
        <NuxtLink
          :to="computeLink('/qualiopi-evaluations')"
          active-class="bg-secondary text-secondary-foreground"
        >
          {{ $t("navigation.qualiopi-evaluations") }}
        </NuxtLink>
      </UiButton>
      <UiButton
        variant="ghost"
        size="sm"
        as-child
      >
        <NuxtLink
          :to="computeLink('/notifications')"
          active-class="bg-secondary text-secondary-foreground"
        >
          {{ $t("navigation.notifications") }}
        </NuxtLink>
      </UiButton>
      <UiButton
        variant="ghost"
        size="sm"
        as-child
      >
        <NuxtLink
          :to="computeLink('/public-card')"
          active-class="bg-secondary text-secondary-foreground"
        >
          {{ $t("navigation.public-card") }}
        </NuxtLink>
      </UiButton>
    </nav>

    <div class="flex items-center gap-2">
      <UiTabs v-model="lang">
        <UiTabsList>
          <UiTabsTrigger
            v-for="language in languages"
            :key="language"
            :value="language"
          >
            <span class="uppercase">
              {{ language }}
            </span>

            <span
              v-if="completeLanguages.includes(language)"
              class="ml-1 block size-1.25 rounded-full bg-emerald-600 dark:bg-emerald-500"
            />
            <span
              v-else-if="partialLanguages.includes(language)"
              class="ml-1 block size-1.25 rounded-full bg-amber-600 dark:bg-amber-500"
            />
            <span
              v-else
              class="ml-1 block size-1.25 rounded-full bg-current/75"
            />
          </UiTabsTrigger>
        </UiTabsList>
      </UiTabs>

      <UiButton variant="outline">
        {{ $t("header.preview") }}
      </UiButton>

      <UiButton>
        {{ $t("header.publish", { version: program.nextVersionNumber }) }}
      </UiButton>
    </div>
  </header>
</template>
