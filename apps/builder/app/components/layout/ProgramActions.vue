<script setup lang="ts">
import {
  CloudUpload,
  DoorOpen,
  Download,
  FileDown,
  GitCompare,
  Undo2,
} from '@lucide/vue';
import { StringUtils } from '@kanopa/types';

const organization = useActiveOrganization();
const program = useActiveProgram();
</script>

<template>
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
        <UiDropdownMenuItem
          v-if="false"
          disabled
        >
          <GitCompare />
          {{ $t("navigation.file.version.compare") }}
        </UiDropdownMenuItem>
        <UiDropdownMenuItem
          v-if="false"
          disabled
        >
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
</template>
