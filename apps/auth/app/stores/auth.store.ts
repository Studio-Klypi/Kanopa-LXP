import { type AuthState, initialState } from '~/types/states/auth.state.ts';
import type { RegisterPayload } from '~/types/forms/register.form.ts';
import type { LoginPayload } from '~/types/forms/login.form.ts';
import type { ForgotPasswordPayload } from '~/types/forms/forgot-password.form.ts';
import type { ResetPasswordPayload } from '~/types/forms/reset-password.form.ts';
import type { ApiResponse, Language, User } from '@kanopa/types';
import type { CreatePasswordPayload } from '~/types/forms/create-password.form.ts';

export const useAuth = defineStore('auth', {
  state: (): AuthState => ({ ...initialState }),
  getters: {
    apiUrl: () => useRuntimeConfig().public.api.url,
    translate: () => useNuxtApp().$i18n.t,
    locale: () => useNuxtApp().$i18n.locale.value,

    isLoggedIn: state => !!state.user,
  },
  actions: {
    async recover() {},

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

    async forgotPassword(payload: ForgotPasswordPayload) {
      if (this.loading.forgotPassword) return;
      this.loading.forgotPassword = true;

      await new Promise(resolve => setTimeout(resolve, 1500));
      console.log('[ForgotPassword] Payload received', payload);
      this.loading.forgotPassword = false;
    },
    async resetPassword(payload: ResetPasswordPayload) {
      if (this.loading.resetPassword) return;
      this.loading.resetPassword = true;

      await new Promise(resolve => setTimeout(resolve, 1500));
      console.log('[ResetPassword] Payload received', payload);
      this.loading.resetPassword = false;
    },
  },
});
