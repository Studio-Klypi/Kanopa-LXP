import type {
  ApiResponse,
  App,
  Language,
  List,
  NotificationChannel,
  Theme,
  User,
} from '@kanopa/types';

export default function useUserPreferencesUpdate(app: App) {
  const apiUrl = useRuntimeConfig().public.api.url;
  const setLocale = useNuxtApp().$i18n.setLocale;
  const subdomain = useSubdomain();

  const savingLang = ref<boolean>(false);
  const savingTimezone = ref<boolean>(false);
  const savingTheme = ref<boolean>(false);
  const savingNotifications = ref<boolean>(false);

  async function saveLanguage(lang: Language) {
    if (savingLang.value) return null;
    savingLang.value = true;

    let user = null;

    try {
      const response = await $fetch<ApiResponse<User>>(
        `${apiUrl}/auth/save/lang`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: {
            'x-app': app,
            ...(subdomain.value && { 'x-organization': subdomain.value }),
          },
          body: {
            lang,
          },
        },
      );

      user = response.data;
    }
    catch (e) {
      console.error(e);
    }
    finally {
      savingLang.value = false;
    }

    return user;
  }
  async function saveTimezone(timezone: string) {
    if (savingTimezone.value) return null;
    savingTimezone.value = true;

    let user = null;

    try {
      const response = await $fetch<ApiResponse<User>>(
        `${apiUrl}/auth/save/timezone`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: {
            'x-app': app,
            ...(subdomain.value && { 'x-organization': subdomain.value }),
          },
          body: {
            timezone,
          },
        },
      );

      user = response.data;
    }
    catch (e) {
      console.error(e);
    }
    finally {
      savingTimezone.value = false;
    }

    return user;
  }
  async function saveTheme(theme: Theme) {
    if (savingTheme.value) return null;
    savingTheme.value = true;

    let user = null;

    try {
      const response = await $fetch<ApiResponse<User>>(
        `${apiUrl}/auth/save/theme`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: {
            'x-app': app,
            ...(subdomain.value && { 'x-organization': subdomain.value }),
          },
          body: {
            theme,
          },
        },
      );

      user = response.data;
    }
    catch (e) {
      console.error(e);
    }
    finally {
      savingTheme.value = false;
    }

    return user;
  }
  async function saveNotifications(
    enabled: boolean,
    channels: List<NotificationChannel>,
  ) {
    if (savingNotifications.value) return null;
    savingNotifications.value = true;

    let user = null;

    try {
      const response = await $fetch<ApiResponse<User>>(
        `${apiUrl}/auth/save/notifications`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: {
            'x-app': app,
            ...(subdomain.value && { 'x-organization': subdomain.value }),
          },
          body: {
            notificationsEnabled: enabled,
            notificationChannels: channels,
          },
        },
      );
      user = response.data;
    }
    catch (e) {
      console.error(e);
    }
    finally {
      savingNotifications.value = false;
    }

    return user;
  }

  return {
    savingLang,
    savingTimezone,
    savingTheme,
    savingNotifications,
    saveLanguage,
    saveTimezone,
    saveTheme,
    saveNotifications,
  };
}
