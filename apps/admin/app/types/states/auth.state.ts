import type { Nullable, Organization, User } from '@kanopa/types';

export interface AuthState {
  user: Nullable<User>;
  organization: Nullable<Organization>;

  loading: {
    save: {
      organizationDetails: boolean;
    };
  };
}
export const initialState: AuthState = {
  user: null,
  organization: null,

  loading: {
    save: {
      organizationDetails: false,
    },
  },
};
