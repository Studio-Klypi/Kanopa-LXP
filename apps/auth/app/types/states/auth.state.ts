import type { User } from '@kanopa/types';

export interface AuthState {
  user: User | null;
  loading: {
    register: boolean;
    login: boolean;
    forgotPassword: boolean;
    resetPassword: boolean;
    finalize: boolean;
  };
}
export const initialState: AuthState = {
  user: null,
  loading: {
    register: false,
    login: false,
    forgotPassword: false,
    resetPassword: false,
    finalize: false,
  },
};
