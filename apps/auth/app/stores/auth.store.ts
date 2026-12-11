import { type AuthState, initialState } from '~/types/states/auth.state.ts';
import type { RegisterPayload } from '~/types/forms/register.form.ts';
import type { LoginPayload } from '~/types/forms/login.form.ts';
import type { ForgotPasswordPayload } from '~/types/forms/forgot-password.form.ts';
import type { ResetPasswordPayload } from '~/types/forms/reset-password.form.ts';
import {
  type ApiResponse,
  type Language,
  StringUtils,
  type User,
} from '@kanopa/types';
import type { CreatePasswordPayload } from '~/types/forms/create-password.form.ts';

export const useAuth = defineStore('auth', {
  state: (): AuthState => ({ ...initialState }),
  getters: {
    apiUrl: () => useRuntimeConfig().public.api.url,
    translate: () => useNuxtApp().$i18n.t,
    locale: () => useNuxtApp().$i18n.locale.value,
    organization: () => storeToRefs(useOrganization()).organization.value,

    isLoggedIn: state => !!state.user,
  },
  actions: {
    async recover() {
      try {
        const response = await $fetch<ApiResponse<User>>(
          `${this.apiUrl}/auth/me`,
          {
            ...useApiOptions(),
          },
        );

        this.user = response.data;
      }
      catch (e) {
        console.error(e);
      }
    },

    async register(payload: RegisterPayload): Promise<boolean> {
      if (this.loading.register) return false;
      this.loading.register = true;
      let state = true;

      const { accept, ...body } = payload;

      try {
        await $fetch(`${this.apiUrl}/auth/signup`, {
          method: 'POST',
          ...useApiOptions({
            body: {
              ...body,
              lang: this.locale as Language,
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            },
          }),
        });
      }
      catch {
        state = false;
      }
      finally {
        this.loading.register = false;
      }

      return state;
    },
    async login(payload: LoginPayload) {
      if (this.loading.login) return;
      this.loading.login = true;

      try {
        const response = await $fetch<ApiResponse<User>>(
          `${this.apiUrl}/auth/login`,
          {
            method: 'POST',
            ...useApiOptions({
              body: {
                ...payload,
              },
            }),
          },
        );
        this.user = response.data;

        const organizationToNavigateTo = this.organization
          ? StringUtils.replace(useRuntimeConfig().public.apps.learner, {
              alias: this.organization.alias,
            })
          : this.user?.organizations.length === 1
            ? StringUtils.replace(useRuntimeConfig().public.apps.learner, {
                alias: this.user.organizations[0]!.alias,
              })
            : useRuntimeConfig().public.apps.learner.replace('{alias}.', '');
        useExternalNavigation(organizationToNavigateTo);
      }
      catch (e) {
        console.error(e);
      }
      finally {
        this.loading.login = false;
      }
    },

    async finalizeAccount(token: string, payload: CreatePasswordPayload) {
      if (this.loading.finalize) return false;
      this.loading.finalize = true;
      let state = true;

      try {
        const response = await $fetch<ApiResponse<User>>(
          `${this.apiUrl}/auth/verify`,
          {
            method: 'POST',
            ...useApiOptions({
              body: {
                token,
                ...payload,
              },
            }),
          },
        );
        this.user = response.data;
      }
      catch {
        state = false;
      }
      finally {
        this.loading.finalize = false;
      }

      return state;
    },

    async forgotPassword(payload: ForgotPasswordPayload): Promise<boolean> {
      if (this.loading.forgotPassword) return false;
      this.loading.forgotPassword = true;
      let state = true;

      try {
        await $fetch(`${this.apiUrl}/auth/forgot-password`, {
          method: 'POST',
          ...useApiOptions({
            body: {
              ...payload,
            },
          }),
        });
      }
      catch (e) {
        console.error(e);
        state = false;
      }
      finally {
        this.loading.forgotPassword = false;
      }

      return state;
    },
    async resetPassword(
      token: string,
      payload: ResetPasswordPayload,
    ): Promise<boolean> {
      if (this.loading.resetPassword) return false;
      this.loading.resetPassword = true;
      let state = true;

      try {
        await $fetch(`${this.apiUrl}/auth/reset-password`, {
          method: 'POST',
          ...useApiOptions({
            body: {
              token,
              password: payload.new,
              logout: payload.logout,
            },
          }),
        });
      }
      catch {
        state = false;
      }
      finally {
        this.loading.resetPassword = false;
      }
      return state;
    },
  },
});
