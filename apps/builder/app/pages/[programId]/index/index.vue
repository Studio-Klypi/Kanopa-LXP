<script lang="ts" setup></script>

<template>
  <UiPage name="program.no-item-selected">
    <UiEmpty>
      <UiEmptyHeader>
        <UiEmptyTitle>{{ $t("program.content.empty.title") }}</UiEmptyTitle>
        <UiEmptyDescription>
          {{ $t("program.content.empty.description") }}
        </UiEmptyDescription>
      </UiEmptyHeader>
    </UiEmpty>
  </UiPage>
</template>
