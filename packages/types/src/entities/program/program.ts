import { Translation } from "../translation.js";
import { List, Nullable } from "../../objects/object.js";
import { Language, User } from "../auth/user.js";
import { Asset } from "../system/asset.js";
import { UnlockCondition } from "./logic.js";
import { SectionCarousel } from "./sections/carousel.js";
import { SectionFile } from "./sections/file.js";
import { SectionForm } from "./sections/form.js";
import { SectionImage } from "./sections/image.js";
import { SectionLink } from "./sections/link.js";
import { SectionQuiz } from "./sections/quiz.js";
import { SectionTaskList } from "./sections/tasklist.js";
import { SectionText } from "./sections/text.js";
import { SectionTimeline } from "./sections/timeline.js";
import { SectionUpload } from "./sections/upload.js";
import { SectionVideo } from "./sections/video.js";

export * from "./sections/carousel.js";
export * from "./sections/file.js";
export * from "./sections/form.js";
export * from "./sections/image.js";
export * from "./sections/link.js";
export * from "./sections/quiz.js";
export * from "./sections/tasklist.js";
export * from "./sections/text.js";
export * from "./sections/timeline.js";
export * from "./sections/upload.js";
export * from "./sections/video.js";
export * from "./logic.js";

export enum ProgramStatus {
  Active = "active",
  Archived = "archived",
}
export enum ProgramVersionState {
  Draft = "draft",
  Published = "published",
}
export enum SectionType {
  Text = "text",
  Image = "image",
  Video = "video",
  Quiz = "quiz",
  Form = "form",
  TaskList = "tasklist",
  Timeline = "timeline",
  Carousel = "carousel",
  File = "file",
  Upload = "upload",
  Link = "link",
}

export interface Program {
  id: string;
  status: ProgramStatus;
  slug: string;
  title: Translation;
  description: Translation;
  nextVersionNumber: number;
  createdAt: Date;
  updatedAt: Date;
  archivedAt: Nullable<Date>;

  creator: Nullable<User>;
  draftVersion: ProgramVersionListed | ProgramVersion;
  lastPublishedVersion: Nullable<ProgramVersionListed>;
  cover: Nullable<Asset>;
  versions: List<ProgramVersionListed>;
}

export interface ProgramVersion {
  id: string;
  state: ProgramVersionState;
  number: Nullable<number>;
  languages: List<Language>;
  changelog: Nullable<string>;
  revision: number;
  publishedAt: Nullable<Date>;
  createdAt: Date;
  updatedAt: Date;

  publisher: Nullable<User>;
  lastEditor: Nullable<User>;
  stages: List<Stage>;
  conditions: List<UnlockCondition>;
}
export type ProgramVersionListed = Omit<
  ProgramVersion,
  "stages" | "conditions"
>;

export interface Stage {
  id: string;
  lineageId: string;
  position: number;
  title: Translation;
  description: Translation;
  cover: Nullable<Asset>;
  required: boolean;
  createdAt: Date;
  updatedAt: Date;

  contents: List<Content>;
}

export interface Content {
  id: string;
  lineageId: string;
  position: number;
  title: Translation;
  required: boolean;
  createdAt: Date;
  updatedAt: Date;

  sections: List<Section>;
}

interface SectionBase {
  id: string;
  lineageId: string;
  position: number;
  type: SectionType;
  title: Nullable<Translation>;
  displayTitle: boolean;
  required: boolean;
  createdAt: Date;
  updatedAt: Date;
}
export type Section =
  | (SectionBase & {
      type: SectionType.Carousel;
      config: SectionCarousel;
    })
  | (SectionBase & { type: SectionType.File; config: SectionFile })
  | (SectionBase & { type: SectionType.Form; config: SectionForm })
  | (SectionBase & { type: SectionType.Image; config: SectionImage })
  | (SectionBase & { type: SectionType.Link; config: SectionLink })
  | (SectionBase & { type: SectionType.Quiz; config: SectionQuiz })
  | (SectionBase & { type: SectionType.TaskList; config: SectionTaskList })
  | (SectionBase & { type: SectionType.Text; config: SectionText })
  | (SectionBase & { type: SectionType.Timeline; config: SectionTimeline })
  | (SectionBase & { type: SectionType.Upload; config: SectionUpload })
  | (SectionBase & { type: SectionType.Video; config: SectionVideo });
