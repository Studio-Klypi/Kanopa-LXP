import type { Nullable, Program } from '@kanopa/types';

export interface ProgramState {
  program: Nullable<Program>;
  controller: Nullable<AbortController>;

  loading: {
    entity: boolean;
  };
}
export const initialState: ProgramState = {
  program: null,
  controller: null,

  loading: {
    entity: false,
  },
};
