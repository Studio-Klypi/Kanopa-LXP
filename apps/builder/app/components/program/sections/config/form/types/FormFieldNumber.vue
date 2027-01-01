<script setup lang="ts">
defineProps<{
  pageIndex: number;
  fieldIndex: number;
}>();
</script>

<template>
  <div class="flex items-center gap-3">
    <UiFormField
      v-slot="{ componentField }"
      :name="`pages[${pageIndex}].fields[${fieldIndex}].numberMin`"
    >
      <UiFormItem class="flex-1">
        <UiFormLabel>{{ $t("fields.form.number-min") }}</UiFormLabel>
        <UiFormControl>
          <UiNumberField v-bind="componentField">
            <UiNumberFieldContent>
              <UiNumberFieldInput />
            </UiNumberFieldContent>
          </UiNumberField>
        </UiFormControl>
      </UiFormItem>
    </UiFormField>

    <UiFormField
      v-slot="{ componentField }"
      :name="`pages[${pageIndex}].fields[${fieldIndex}].numberMax`"
    >
      <UiFormItem class="flex-1">
        <UiFormLabel>{{ $t("fields.form.number-max") }}</UiFormLabel>
        <UiFormControl>
          <UiNumberField v-bind="componentField">
            <UiNumberFieldContent>
              <UiNumberFieldInput />
            </UiNumberFieldContent>
          </UiNumberField>
        </UiFormControl>
      </UiFormItem>
    </UiFormField>
  </div>
</template>
