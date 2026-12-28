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
      condition: boolean;
    };
    save: {
      stage: boolean;
      stageCover: boolean;
      content: boolean;
      section: List<string>;
      cover: boolean;
      condition: List<string>;
    };
    delete: {
      stage: List<string>;
      content: List<string>;
      section: List<string>;
      condition: List<string>;
    };
    duplicate: {
      stage: List<string>;
      content: List<string>;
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
      condition: false,
    },
    save: {
      stage: false,
      stageCover: false,
      content: false,
      section: [],
      cover: false,
      condition: [],
    },
    delete: {
      stage: [],
      content: [],
      section: [],
      condition: [],
    },
    duplicate: {
      stage: [],
      content: [],
      section: [],
    },
  },
};
