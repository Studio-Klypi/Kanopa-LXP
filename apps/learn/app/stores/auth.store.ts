import {
  type ApiResponse,
  type Organization,
  OrganizationRole,
  StringUtils,
  type User,
} from '@kanopa/types';
import { type AuthState, initialState } from '~/types/states/auth.state.ts';
import type { CreateOrganizationPayload } from '~/types/forms/create-organization.form.ts';

export const useAuth = defineStore('auth', {
  state: (): AuthState => ({ ...initialState }),
  getters: {
    apiUrl: () => useRuntimeConfig().public.api.url,
    translate: () => useNuxtApp().$i18n.t,
    setLocale: () => useNuxtApp().$i18n.setLocale,

    loginUrl: (state) => {
      const url = useRuntimeConfig().public.apps.auth.login;

      if (state.organization)
        return StringUtils.replace(url, { alias: state.organization.alias });
      else return url.replace('{alias}.', '');
    },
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

    async createOrganization(payload: CreateOrganizationPayload) {
      if (!this.user || this.loading.createOrganization) return;
      this.loading.createOrganization = true;

      try {
        const response = await $fetch<ApiResponse<Organization>>(
          `${this.apiUrl}/organizations`,
          {
            method: 'POST',
            ...useApiOptions({
              body: payload,
            }),
          },
        );

        const organization = response.data;
        this.user.organizations = [
          ...this.user.organizations,
          {
            id: organization.id,
            alias: organization.alias,
            name: organization.name,
            accentColor: organization.accentColor,
            role: OrganizationRole.Administrator,
          },
        ];

        useExternalNavigation(
          StringUtils.replace(useRuntimeConfig().public.apps.learn, {
            alias: organization.alias,
          }),
        );
      }
      catch (e) {
        console.error(e);
      }
      finally {
        this.loading.createOrganization = false;
      }
    },
  },
});
