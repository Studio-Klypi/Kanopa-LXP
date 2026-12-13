import type { List, Nullable, Program } from '@kanopa/types';

export interface ProgramsState {
  programs: List<Program>;
  program: Nullable<Program>;
  listController: Nullable<AbortController>;

  loading: {
    list: boolean;
    specimen: boolean;

    create: boolean;
    save: boolean;
  };
}
export const initialState: ProgramsState = {
  programs: [],
  program: null,
  listController: null,

  loading: {
    list: false,
    specimen: false,

    create: false,
    save: false,
  },
};
