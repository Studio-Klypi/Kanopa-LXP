import type { Nullable, Program, ProgramVersion } from '@kanopa/types';
import { Language } from '@kanopa/types';

export interface ProgramState {
  program: Nullable<Program & { draftVersion: ProgramVersion }>;
  controller: Nullable<AbortController>;
  lang: Language;

  loading: {
    entity: boolean;
    create: {
      stage: boolean;
    };
    save: {
      stage: boolean;
    };
  };
}
export const initialState: ProgramState = {
  program: null,
  controller: null,
  lang: Language.French,

  loading: {
    entity: false,
    create: {
      stage: false,
    },
    save: {
      stage: false,
    },
  },
};
