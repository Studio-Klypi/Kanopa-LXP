<script setup lang="ts">
import { Language } from '@kanopa/types';

const languages = Object.values(Language);

const value = defineModel<Language>('value', { required: true });
</script>

<template>
  <UiSelect
    :model-value="value"
    @update:model-value="(v) => (value = v as Language)"
  >
    <UiSelectTrigger>
      <UiSelectValue :placeholder="$t('common.fields.language.placeholder')" />
    </UiSelectTrigger>

    <UiSelectContent>
      <UiSelectItem
        v-for="lang in languages"
        :key="lang"
        :value="lang"
      >
        {{ $t(`common.languages.${lang}`) }}
      </UiSelectItem>
    </UiSelectContent>
  </UiSelect>
</template>
