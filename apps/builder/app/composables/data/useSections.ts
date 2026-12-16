import { type List, SectionType } from '@kanopa/types';
import type { LucideIcon } from '@lucide/vue';
import {
  Camera,
  CircleQuestionMark,
  CloudUpload,
  File,
  Form,
  GalleryHorizontal,
  Image,
  Link,
  ListChecks,
  TextAlignJustifyStart,
  Timeline,
} from '@lucide/vue';

interface SectionGroup {
  key: string;
  children: List<SectionItem>;
}
interface SectionItem {
  type: SectionType;
  icon: LucideIcon;
  disabled?: boolean;
}

export function useSections(): List<SectionGroup> {
  return [
    {
      key: 'present',
      children: [
        {
          type: SectionType.Text,
          icon: TextAlignJustifyStart,
        },
        {
          type: SectionType.Image,
          icon: Image,
          disabled: true,
        },
        {
          type: SectionType.Video,
          icon: Camera,
          disabled: true,
        },
        {
          type: SectionType.Carousel,
          icon: GalleryHorizontal,
          disabled: true,
        },
        {
          type: SectionType.Timeline,
          icon: Timeline,
        },
      ],
    },
    {
      key: 'resources',
      children: [
        {
          type: SectionType.File,
          icon: File,
          disabled: true,
        },
        {
          type: SectionType.Link,
          icon: Link,
          disabled: true,
        },
      ],
    },
    {
      key: 'evaluate',
      children: [
        {
          type: SectionType.Quiz,
          icon: CircleQuestionMark,
          disabled: true,
        },
      ],
    },
    {
      key: 'collect',
      children: [
        {
          type: SectionType.Form,
          icon: Form,
          disabled: true,
        },
        {
          type: SectionType.Upload,
          icon: CloudUpload,
          disabled: true,
        },
        {
          type: SectionType.TaskList,
          icon: ListChecks,
          disabled: true,
        },
      ],
    },
  ];
}

export function useFlattenSections(): List<SectionItem> {
  return useSections().reduce<List<SectionItem>>((acc, curr) => {
    acc = [...acc, ...curr.children];
    return acc;
  }, []);
}
