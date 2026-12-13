<script setup lang="ts">
import {
  Archive,
  Check,
  Copy,
  Download,
  Edit2,
  Eye,
  MoreHorizontal,
  Wrench,
} from '@lucide/vue';
import { type Program, StringUtils } from '@kanopa/types';
import { useClipboard } from '@vueuse/core';
import ProgramDialog from '~/components/programs/dialogs/ProgramDialog.vue';
import type { HTMLAttributes } from 'vue';

const props = withDefaults(
  defineProps<{
    program: Program;
    showBuild?: boolean;
    showOpen?: boolean;
    class?: HTMLAttributes['class'];
  }>(),
  {
    showBuild: true,
    showOpen: true,
  },
);

const organization = useActiveOrganization();

const { copy, copied } = useClipboard();

const editOpen = ref<boolean>(false);
</script>

<template>
  <div :class="props.class">
    <UiDropdownMenu>
      <UiDropdownMenuTrigger as-child>
        <slot>
          <UiButton
            variant="outline"
            size="icon-sm"
            @click.stop.prevent
          >
            <MoreHorizontal />
          </UiButton>
        </slot>
      </UiDropdownMenuTrigger>
      <UiDropdownMenuContent align="end">
        <UiDropdownMenuGroup>
          <NuxtLink
            v-if="showOpen"
            :to="`/programs/${program.id}`"
          >
            <UiDropdownMenuItem>
              <Eye />
              {{ $t("common.buttons.open") }}
            </UiDropdownMenuItem>
          </NuxtLink>
          <UiDropdownMenuItem disabled>
            <Download />
            {{ $t("programs.actions.download-plan") }}
          </UiDropdownMenuItem>
        </UiDropdownMenuGroup>
        <UiDropdownMenuSeparator />

        <UiDropdownMenuGroup>
          <UiDropdownMenuItem @click="() => (editOpen = true)">
            <Edit2 />
            {{ $t("common.buttons.edit") }}
          </UiDropdownMenuItem>
          <NuxtLink
            :to="
              StringUtils.replace(useRuntimeConfig().public.apps.builder, {
                alias: organization.alias,
                program: program.id,
              })
            "
            external
          >
            <UiDropdownMenuItem v-if="showBuild">
              <Wrench />
              {{ $t("common.buttons.build") }}
            </UiDropdownMenuItem>
          </NuxtLink>
          <UiDropdownMenuItem disabled>
            <Archive />
            {{ $t("common.buttons.archive") }}
          </UiDropdownMenuItem>
        </UiDropdownMenuGroup>
        <UiDropdownMenuSeparator />

        <UiDropdownMenuGroup>
          <UiDropdownMenuItem @click="() => copy(program.id)">
            <Check v-if="copied" />
            <Copy v-else />
            {{ $t("common.buttons.copy.id") }}
          </UiDropdownMenuItem>
        </UiDropdownMenuGroup>
      </UiDropdownMenuContent>
    </UiDropdownMenu>

    <ProgramDialog
      v-model:open="editOpen"
      :program
    />
  </div>
</template>
