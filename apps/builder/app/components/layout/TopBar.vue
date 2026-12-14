<script setup lang="ts">
import { Language } from '@kanopa/types';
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

function computeLink(path: string): string {
  return `/${program.value.id}/${path.startsWith('/') ? path.substring(1) : path}`;
}
</script>

<template>
  <header
    class="sticky top-0 z-10 bg-background flex items-center justify-between px-4 py-4 gap-12 border-b"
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
            <UiDropdownMenuItem disabled>
              <DoorOpen />
              {{ $t("common.buttons.close") }}
            </UiDropdownMenuItem>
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
          exact-active-class="bg-secondary text-secondary-foreground"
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
      <UiTabs>
        <UiTabsList>
          <UiTabsTrigger
            v-for="lang in languages"
            :key="lang"
            :value="lang"
          >
            {{ lang.toUpperCase() }}
            <span class="ml-1 block size-1 rounded-full bg-current/75" />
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
