<script setup lang="ts">
import { AssetPurpose } from '@kanopa/types';
import AssetField from '@kanopa/design/app/components/storage/AssetField.vue';

const store = useProgram();
const { program } = storeToRefs(store);

function onCoverChange(assetId: string | null) {
  store.updateCover(assetId);
}
</script>

<template>
  <UiPage name="public-card">
    <div class="flex flex-col gap-2 max-w-md">
      <AssetField
        :model-value="program?.cover?.id ?? null"
        :asset="program?.cover"
        :purpose="AssetPurpose.ProgramCover"
        @update:model-value="onCoverChange"
      />
    </div>
  </UiPage>
</template>
