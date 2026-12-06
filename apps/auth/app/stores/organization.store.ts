import type { OrganizationState } from '~/types/states/organization.state.ts';
import { initialState } from '~/types/states/organization.state.ts';
import type { ApiResponse, OrganizationBranding } from '@kanopa/types';

export const useOrganization = defineStore('organization', {
  state: (): OrganizationState => ({ ...initialState }),
  getters: {
    apiUrl: () => useRuntimeConfig().public.api.url,
  },
  actions: {
    async recover(alias: string) {
      try {
        const response = await $fetch<ApiResponse<OrganizationBranding>>(
          `${this.apiUrl}/organizations/public/${alias}`,
          {
            ...useApiOptions({}),
          },
        );

        this.organization = response.data;

        if (this.organization?.accentColor) {
          document.documentElement.style.setProperty('--primary', this.organization.accentColor);
        }
      }
      catch (e) {
        console.error(e);
      }
    },
  },
});
