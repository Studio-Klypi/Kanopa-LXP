import { Prisma } from '@prisma/client';

export const CAROUSEL_INCLUDES = {
  linkedSlides: {
    orderBy: {
      position: 'asc',
    },
    include: {
      relAsset: {
        include: {
          relUploader: {
            include: {
              linkedPreferences: true,
            },
          },
        },
      },
    },
  },
} satisfies Prisma.SectionCarouselInclude;
export const FILE_INCLUDES = {
  relAsset: {
    include: {
      relUploader: {
        include: {
          linkedPreferences: true,
        },
      },
    },
  },
} satisfies Prisma.SectionFileInclude;
export const FORM_INCLUDES = {
  linkedPages: {
    orderBy: {
      position: 'asc',
    },
    include: {
      linkedFields: {
        orderBy: {
          position: 'asc',
        },
        include: {
          linkedOptions: {
            orderBy: {
              position: 'asc',
            },
          },
        },
      },
    },
  },
} satisfies Prisma.SectionFormInclude;
export const IMAGE_INCLUDES = {
  relAsset: {
    include: {
      relUploader: {
        include: {
          linkedPreferences: true,
        },
      },
    },
  },
} satisfies Prisma.SectionImageInclude;
export const LINK_INCLUDES = {
  relAsset: {
    include: {
      relUploader: {
        include: {
          linkedPreferences: true,
        },
      },
    },
  },
} satisfies Prisma.SectionLinkInclude;
export const QUIZ_INCLUDES = {
  linkedQuestions: {
    orderBy: {
      position: 'asc',
    },
    include: {
      relAsset: {
        include: {
          relUploader: {
            include: {
              linkedPreferences: true,
            },
          },
        },
      },
      linkedOptions: {
        orderBy: {
          position: 'asc',
        },
      },
    },
  },
} satisfies Prisma.SectionQuizInclude;
export const TASK_LIST_INCLUDES = {
  linkedItems: {
    orderBy: {
      position: 'asc',
    },
  },
} satisfies Prisma.SectionTaskListInclude;
export const TIMELINE_INCLUDES = {
  linkedItems: {
    orderBy: {
      position: 'asc',
    },
    include: {
      relAsset: {
        include: {
          relUploader: {
            include: {
              linkedPreferences: true,
            },
          },
        },
      },
    },
  },
} satisfies Prisma.SectionTimelineInclude;

export const SECTION_INCLUDES = {
  linkedTaskList: {
    include: TASK_LIST_INCLUDES,
  },
  linkedCarousel: {
    include: CAROUSEL_INCLUDES,
  },
  linkedQuiz: {
    include: QUIZ_INCLUDES,
  },
  linkedForm: {
    include: FORM_INCLUDES,
  },
  linkedTimeline: {
    include: TIMELINE_INCLUDES,
  },
  linkedFile: {
    include: FILE_INCLUDES,
  },
  linkedImage: {
    include: IMAGE_INCLUDES,
  },
  linkedLink: {
    include: LINK_INCLUDES,
  },
  linkedText: true,
  linkedUpload: true,
  linkedVideo: true,
} satisfies Prisma.SectionInclude;
