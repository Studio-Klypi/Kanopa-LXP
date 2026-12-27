<script setup lang="ts">
import {
  type Nullable,
  type SectionVideo,
  VideoProvider,
  VideoUtils,
} from '@kanopa/types';
import { Clipboard } from '@lucide/vue';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  type VideoConfigPayload,
  videoConfigSchema,
} from '~/types/forms/sections/config/video-config.form.ts';

const props = defineProps<{
  stageId: string;
  contentId: string;
  sectionId: string;
  config: Nullable<SectionVideo>;
}>();

const providers = Object.values(VideoProvider);
const pasting = ref<boolean>(false);

const store = useProgram();

// todo: use this video as example - https://youtu.be/-vXBMfofbrs?si=SiLipCX4K662oovp - @loicmaes

const form = useForm({
  validationSchema: toTypedSchema(videoConfigSchema),
  initialValues: {
    provider: props.config?.provider ?? VideoProvider.YouTube,
    externalId: props.config?.externalId ?? undefined,
    externalHash: props.config?.externalHash,
  },
  keepValuesOnUnmount: true,
});

const previewVideoUrl = computed(() => {
  if (!form.values.provider || !form.values.externalId) return null;
  return VideoUtils.computeUrlToProvider(
    form.values.provider,
    form.values.externalId,
    form.values.externalHash ?? null,
  );
});

async function pasteFromClipboard() {
  if (!form.values.provider) return;

  pasting.value = true;

  try {
    const text = await navigator.clipboard.readText();

    const { id, hash } = VideoUtils.parseUrlFromProvider(
      form.values.provider,
      text,
    );
    form.setFieldValue('externalId', id);
    form.setFieldValue('externalHash', hash);
  }
  catch {
    /* empty */
  }
  finally {
    pasting.value = false;
  }
}

const { status } = useAutosave(
  () => form.values,
  async values =>
    store.updateSectionConfig(
      props.stageId,
      props.contentId,
      props.sectionId,
      values,
    ),
  {
    validate: () =>
      form
        .validate()
        .then(({ valid }) =>
          valid ? (form.values as VideoConfigPayload) : valid,
        ),
  },
);
</script>

<template>
  <div class="flex flex-col gap-4">
    <AutosaveError :status="status" />

    <UiFormField
      v-slot="{ componentField }"
      name="provider"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t("fields.platform") }}</UiFormLabel>
        <UiTabs v-bind="componentField">
          <UiTabsList>
            <UiTabsTrigger
              v-for="provider in providers"
              :key="provider"
              :value="provider"
            >
              {{ $t(`common.video-provider.${provider}`) }}
            </UiTabsTrigger>
          </UiTabsList>
        </UiTabs>
      </UiFormItem>
    </UiFormField>
    <div class="flex flex-col @lg/page:flex-row @lg/page:items-end gap-4">
      <UiFormField
        v-slot="{ componentField }"
        name="externalId"
      >
        <UiFormItem class="flex-1">
          <UiFormLabel>{{ $t("fields.external-id") }}</UiFormLabel>
          <UiFormControl>
            <UiInput v-bind="componentField" />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>

      <UiFormField
        v-if="form.values.provider === VideoProvider.Vimeo"
        v-slot="{ componentField }"
        name="externalHash"
      >
        <UiFormItem class="flex-1">
          <UiFormLabel>
            {{ $t("fields.external-hash") }}
          </UiFormLabel>
          <UiFormControl>
            <UiInput
              v-bind="componentField"
              :placeholder="$t('common.labels.optional')"
            />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>

      <UiButton
        class="shrink-0"
        variant="outline"
        :disabled="pasting"
        @click="pasteFromClipboard"
      >
        <UiSpinner v-if="pasting" />
        <Clipboard v-else />
        {{ $t("fields.video-config-from-clipboard") }}
      </UiButton>
    </div>

    <div v-if="previewVideoUrl">
      <iframe
        v-if="form.values.provider === VideoProvider.YouTube"
        :src="previewVideoUrl"
        title="YouTube video player"
        frameborder="0"
        allow="
          accelerometer;
          autoplay;
          clipboard-write;
          encrypted-media;
          gyroscope;
          picture-in-picture;
          web-share;
        "
        referrerpolicy="strict-origin-when-cross-origin"
        allowfullscreen
        class="aspect-video w-full block"
      />
      <iframe
        v-if="form.values.provider === VideoProvider.Vimeo"
        :src="previewVideoUrl"
        title="Vimeo video player"
        frameborder="0"
        allow="autoplay; fullscreen; picture-in-picture; clipboard-write"
        allowfullscreen
        class="aspect-video w-full block"
      />
    </div>
  </div>
</template>
