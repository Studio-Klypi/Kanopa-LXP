import {
  type ApiResponse,
  type Organization,
  StringUtils,
  type User,
} from '@kanopa/types';
import { type AuthState, initialState } from '~/types/states/auth.state.ts';

export const useAuth = defineStore('auth', {
  state: (): AuthState => ({ ...initialState }),
  getters: {
    apiUrl: () => useRuntimeConfig().public.api.url,
    translate: () => useNuxtApp().$i18n.t,

    loginUrl: (state) => {
      const url = useRuntimeConfig().public.apps.auth.login;

      if (state.organization)
        return StringUtils.replace(url, { alias: state.organization.alias });
      else return url.replace('{alias}.', '');
    },
  },
  actions: {
    async recoverUser() {
      try {
        const response = await $fetch<ApiResponse<User>>(
          `${this.apiUrl}/auth/me`,
          {
            ...useApiOptions(),
          },
        );

        this.user = response.data;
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

    async logout() {
      if (!this.user || this.loading.logout) return;
      this.loading.logout = true;

      try {
        await $fetch(`${this.apiUrl}/auth/logout`, {
          method: 'DELETE',
          ...useApiOptions(),
        });

        if (this.organization)
          useExternalNavigation(
            StringUtils.replace(useRuntimeConfig().public.apps.auth.login, {
              alias: this.organization.alias,
            }),
          );
        else if (this.user.organizations.length === 1)
          useExternalNavigation(
            StringUtils.replace(useRuntimeConfig().public.apps.auth.login, {
              alias: this.user.organizations[0]!.alias,
            }),
          );
        else
          useExternalNavigation(
            useRuntimeConfig().public.apps.auth.login.replace('{alias}.', ''),
          );
      }
      catch (e) {
        console.error(e);
      }
      finally {
        this.loading.logout = false;
      }
    },
  },
});
