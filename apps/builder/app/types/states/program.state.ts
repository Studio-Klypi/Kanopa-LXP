import type { List, Nullable, Program, ProgramVersion } from '@kanopa/types';
import { Language } from '@kanopa/types';

export interface ProgramState {
  program: Nullable<Program & { draftVersion: ProgramVersion }>;
  controller: Nullable<AbortController>;
  lang: Language;

  loading: {
    entity: boolean;
    create: {
      stage: boolean;
      content: boolean;
      section: boolean;
    };
    save: {
      stage: boolean;
      content: boolean;
      section: List<string>;
      cover: boolean;
    };
    delete: {
      section: List<string>;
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
      content: false,
      section: false,
    },
    save: {
      stage: false,
      content: false,
      section: [],
      cover: false,
    },
    delete: {
      section: [],
    },
  },
};
