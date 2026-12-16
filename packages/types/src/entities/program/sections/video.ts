import { Nullable } from "../../../objects/object.js";
import { Translated, Translation } from "../../translation.js";

export enum VideoProvider {
  Vimeo = "vimeo",
  YouTube = "youtube",
}

export interface SectionVideo {
  provider: VideoProvider;
  externalId: string;
  externalHash: Nullable<string>;
  externalIdByLang: Nullable<
    Translated<{
      id: string;
      hash: Nullable<string>;
    }>
  >;
  startSeconds: Nullable<number>;
  endSeconds: Nullable<number>;
  transcript: Nullable<Translation>;
  title: Nullable<Translation>;
  thumbnailUrl: Nullable<string>;
  durationSeconds: Nullable<number>;
  updatedAt: Date;
}
