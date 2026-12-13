<script setup lang="ts">
import type { App, List, User } from '@kanopa/types';
import { Language, NotificationChannel, Theme } from '@kanopa/types';

const { setLocale } = useI18n();
const colorMode = useColorMode();

const props = defineProps<{
  user: User;
  app: App;
}>();
const emit = defineEmits<{
  userUpdated: [User];
}>();

const languages = Object.values(Language);
const themes = Object.values(Theme);
const channels = Object.values(NotificationChannel);

const {
  savingLang,
  savingTimezone,
  savingTheme,
  savingNotifications,
  saveTheme,
  saveLanguage,
  saveTimezone,
  saveNotifications,
} = useUserPreferencesUpdate(props.app);

const lang = ref<Language>(props.user.preferences.lang);
const timezone = ref<string>(props.user.preferences.timezone);
const theme = ref<Theme>(props.user.preferences.theme);
const notificationsEnabled = ref<boolean>(
  props.user.preferences.notificationsEnabled,
);
const notificationChannels = ref<List<NotificationChannel>>(
  props.user.preferences.notificationChannels,
);

watch(lang, async (value) => {
  if (!value) return;

  const user = await saveLanguage(value);
  if (!user) return;

  emit('userUpdated', user);
  await setLocale(value as Language);
});
watch(timezone, async (value) => {
  if (!value) return;

  const user = await saveTimezone(value);
  if (!user) return;

  emit('userUpdated', user);
  useColorMode().preference = value;
});
watch(theme, async (value) => {
  if (!value) return;

  const user = await saveTheme(value);
  if (!user) return;

  emit('userUpdated', user);
  colorMode.preference = value;
});
watch([notificationsEnabled, notificationChannels], async (value) => {
  if (!value) return;

  const [enabled, channels] = value;
  const user = await saveNotifications(enabled, channels);
  if (!user) return;

  emit('userUpdated', user);
});
</script>

<template>
  <UiPage name="account.settings.preferences">
    <UiCard>
      <UiCardHeader>
        <UiCardTitle class="text-2xl">
          {{ $t("pages.account.settings.preferences.title") }}
        </UiCardTitle>
      </UiCardHeader>

      <UiCardContent class="flex flex-col gap-6">
        <div class="grid grid-cols-1 gap-6 @xl/page:grid-cols-2">
          <div class="space-y-2">
            <UiLabel for="language">
              {{
                $t("pages.account.settings.preferences.fields.language.label")
              }}
            </UiLabel>
            <UiSelect
              v-model="lang"
              :disabled="savingLang"
            >
              <UiSelectTrigger
                id="language"
                class="w-full"
              >
                <UiSelectValue
                  :placeholder="
                    $t(
                      'pages.account.settings.preferences.fields.language.placeholder',
                    )
                  "
                />
              </UiSelectTrigger>
              <UiSelectContent>
                <UiSelectItem
                  v-for="l in languages"
                  :key="l"
                  :value="l"
                >
                  {{ $t(`common.languages.${l}`) }}
                </UiSelectItem>
              </UiSelectContent>
            </UiSelect>
          </div>
          <div class="space-y-2">
            <UiLabel for="timezone">
              {{
                $t("pages.account.settings.preferences.fields.timezone.label")
              }}
            </UiLabel>
            <UiSelect
              v-model="timezone"
              :disabled="savingTimezone"
            >
              <UiSelectTrigger
                id="timezone"
                class="w-full"
              >
                <UiSelectValue
                  :placeholder="
                    $t(
                      'pages.account.settings.preferences.fields.timezone.placeholder',
                    )
                  "
                />
              </UiSelectTrigger>
              <UiSelectContent>
                <UiSelectItem
                  v-for="zone in useTimeZones()"
                  :key="zone"
                  :value="zone"
                >
                  {{ zone }}
                </UiSelectItem>
              </UiSelectContent>
            </UiSelect>
          </div>
        </div>

        <div class="space-y-2">
          <UiLabel>
            {{ $t("pages.account.settings.preferences.fields.theme") }}
          </UiLabel>
          <div
            class="flex flex-col @lg/page:flex-row @lg/page:items-center gap-2"
          >
            <UiButton
              v-for="t in themes"
              :key="t"
              :variant="theme === t ? 'default' : 'outline'"
              :disabled="savingTheme"
              @click="theme = t"
            >
              {{ $t(`common.themes.${t}`) }}
            </UiButton>
          </div>
        </div>

        <UiSeparator />

        <div class="flex items-center gap-2">
          <UiSwitch
            id="enable-notifications"
            v-model="notificationsEnabled"
            :disabled="savingNotifications"
          />
          <UiLabel for="enable-notifications">
            {{
              $t(
                "pages.account.settings.preferences.fields.notifications.label",
              )
            }}
          </UiLabel>

          <UiSelect
            v-if="notificationsEnabled"
            v-model="notificationChannels"
            multiple
            :disabled="savingNotifications"
          >
            <UiSelectTrigger class="ml-auto">
              <UiSelectValue
                :placeholder="
                  $t(
                    'pages.account.settings.preferences.fields.notifications.placeholder',
                  )
                "
              />
            </UiSelectTrigger>
            <UiSelectContent>
              <UiSelectItem
                v-for="channel in channels"
                :key="channel"
                :value="channel"
              >
                {{ $t(`common.notification-channels.${channel}`) }}
              </UiSelectItem>
            </UiSelectContent>
          </UiSelect>
        </div>
      </UiCardContent>
    </UiCard>
  </UiPage>
</template>
