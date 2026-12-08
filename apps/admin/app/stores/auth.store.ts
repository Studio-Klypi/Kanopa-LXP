import type { ApiResponse, Organization, User } from '@kanopa/types';
import { type AuthState, initialState } from '~/types/states/auth.state.ts';

export const useAuth = defineStore('auth', {
  state: (): AuthState => ({ ...initialState }),
  getters: {
    apiUrl: () => useRuntimeConfig().public.api.url,
  },
  actions: {
    storeUser(user: User) {
      this.user = user;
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
