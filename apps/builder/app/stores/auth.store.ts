import type { ApiResponse, Organization, User } from '@kanopa/types';
import { type AuthState, initialState } from '~/types/states/auth.state.ts';

export const useAuth = defineStore('auth', {
  state: (): AuthState => ({ ...initialState }),
  getters: {
    apiUrl: () => useRuntimeConfig().public.api.url,
    setLocale: () => useNuxtApp().$i18n.setLocale,
  },
  actions: {
    async storeUser(user: User) {
      this.user = user;
      await this.setLocale(this.user.preferences.lang);
      useColorMode().preference = this.user.preferences.theme;
    },
    async recoverUser() {
      try {
        const response = await $fetch<ApiResponse<User>>(
          `${this.apiUrl}/auth/me`,
          {
            ...useApiOptions(),
          },
        );

        this.user = response.data;
        await this.setLocale(this.user.preferences.lang);
        useColorMode().preference = this.user.preferences.theme;
      }
      catch {
        /* empty */
      }
    },
    async recoverOrganization() {
      try {
        const response = await $fetch<ApiResponse<Organization>>(
          `${this.apiUrl}/organizations/current`,
          {
            ...useApiOptions(),
          },
        );

        this.organization = response.data;
        useOrganizationTheme(response.data);
      }
      catch {
        /* empty */
      }
    },
  },
});
