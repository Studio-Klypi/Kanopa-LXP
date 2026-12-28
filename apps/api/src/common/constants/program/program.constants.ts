import { Prisma } from '@prisma/client';
import { SECTION_INCLUDES } from './section.constants';
import { UNLOCK_CONDITIONS_INCLUDES } from './logic.constants';

export const CONTENT_INCLUDES = {
  linkedSections: {
    orderBy: {
      position: 'asc',
    },
    include: {
      ...SECTION_INCLUDES,
    },
  },
} satisfies Prisma.ContentInclude;

export const STAGE_INCLUDES = {
  relCover: {
    include: {
      relUploader: {
        include: {
          linkedPreferences: true,
        },
      },
    },
  },
  linkedContents: {
    orderBy: {
      position: 'asc',
    },
    include: {
      ...CONTENT_INCLUDES,
    },
  },
} satisfies Prisma.StageInclude;

export const PROGRAM_VERSION_INCLUDES = {
  relPublisher: {
    include: {
      linkedPreferences: true,
    },
  },
  relLastEditor: {
    include: {
      linkedPreferences: true,
    },
  },
} satisfies Prisma.ProgramVersionInclude;
export const PROGRAM_VERSION_DETAILS_INCLUDES = {
  ...PROGRAM_VERSION_INCLUDES,
  linkedStages: {
    include: {
      ...STAGE_INCLUDES,
    },
    orderBy: {
      position: 'asc',
    },
  },
  linkedConditions: {
    include: {
      ...UNLOCK_CONDITIONS_INCLUDES,
    },
  },
} satisfies Prisma.ProgramVersionInclude;

export const PROGRAM_INCLUDES = {
  relCreator: {
    include: {
      linkedPreferences: true,
    },
  },
  relCover: {
    include: {
      relUploader: {
        include: {
          linkedPreferences: true,
        },
      },
    },
  },
  relDraftVersion: {
    include: {
      ...PROGRAM_VERSION_INCLUDES,
    },
  },
  relPublishedVersion: {
    include: {
      ...PROGRAM_VERSION_INCLUDES,
    },
  },
} satisfies Prisma.ProgramInclude;
export const PROGRAM_DETAILS_INCLUDES = {
  ...PROGRAM_INCLUDES,
  relDraftVersion: {
    include: {
      ...PROGRAM_VERSION_DETAILS_INCLUDES,
    },
  },
} satisfies Prisma.ProgramInclude;
