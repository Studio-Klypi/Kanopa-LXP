import type { ApiResponse, Nullable, Organization, User } from '@kanopa/types';
import { type AuthState, initialState } from '~/types/states/auth.state.ts';
import type { OrganizationIdentityPayload } from '~/types/forms/organization/organization-identity.form.ts';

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

    async saveOrganizationDetails(
      payload: OrganizationIdentityPayload,
    ): Promise<boolean> {
      if (this.loading.save.organizationDetails) return false;
      this.loading.save.organizationDetails = true;
      let state = true;

      try {
        const response = await $fetch<ApiResponse<Organization>>(
          `${this.apiUrl}/organizations/save`,
          {
            method: 'PUT',
            ...useApiOptions({
              body: {
                ...payload,
                accentColor: `#${payload.accentColor}`.toUpperCase(),
              },
            }),
          },
        );

        this.organization = response.data;
        useOrganizationTheme(response.data);
      }
      catch {
        state = false;
      }
      finally {
        this.loading.save.organizationDetails = false;
      }

      return state;
    },

    async updateOrganizationLogo(logoAssetId: Nullable<string>): Promise<boolean> {
      try {
        const response = await $fetch<ApiResponse<Organization>>(
          `${this.apiUrl}/organizations/save/logo`,
          {
            method: 'PATCH',
            ...useApiOptions({ body: { logoAssetId } }),
          },
        );

        this.organization = response.data;
        useOrganizationTheme(response.data);
        return true;
      }
      catch {
        return false;
      }
    },
  },
});
