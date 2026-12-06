import type { List, Nullable, Plan } from '@kanopa/types';

export interface PlansState {
  plans: List<Plan>;
  controllers: {
    list: Nullable<AbortController>;
  };
  loading: {
    list: boolean;
  };
}
export const initialState: PlansState = {
  plans: [],
  controllers: {
    list: null,
  },
  loading: {
    list: false,
  },
};
