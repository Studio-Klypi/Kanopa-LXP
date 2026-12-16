import { SectionType } from '@prisma/client';
import type { ClassConstructor } from 'class-transformer';
import { UpdateSectionCarouselConfigDto } from './update-carousel-section-config.dto';
import { UpdateSectionFileConfigDto } from './update-file-section-config.dto';
import { UpdateSectionFormConfigDto } from './update-form-section-config.dto';
import { UpdateSectionImageConfigDto } from './update-image-section-config.dto';
import { UpdateSectionLinkConfigDto } from './update-link-section-config.dto';
import { UpdateSectionQuizConfigDto } from './update-quiz-section-config.dto';
import { UpdateSectionTaskListConfigDto } from './update-tasklist-section-config.dto';
import { UpdateSectionTextConfigDto } from './update-text-section-config.dto';
import { UpdateSectionTimelineConfigDto } from './update-timeline-section-config.dto';
import { UpdateSectionUploadConfigDto } from './update-upload-section-config.dto';
import { UpdateSectionVideoConfigDto } from './update-video-section-config.dto';

export const SECTION_CONFIG_DTO: Record<
  SectionType,
  ClassConstructor<object>
> = {
  [SectionType.carousel]: UpdateSectionCarouselConfigDto,
  [SectionType.file]: UpdateSectionFileConfigDto,
  [SectionType.form]: UpdateSectionFormConfigDto,
  [SectionType.image]: UpdateSectionImageConfigDto,
  [SectionType.link]: UpdateSectionLinkConfigDto,
  [SectionType.quiz]: UpdateSectionQuizConfigDto,
  [SectionType.tasklist]: UpdateSectionTaskListConfigDto,
  [SectionType.text]: UpdateSectionTextConfigDto,
  [SectionType.timeline]: UpdateSectionTimelineConfigDto,
  [SectionType.upload]: UpdateSectionUploadConfigDto,
  [SectionType.video]: UpdateSectionVideoConfigDto,
};
