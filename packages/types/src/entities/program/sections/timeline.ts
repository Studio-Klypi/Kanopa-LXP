import { List, Nullable } from "../../../objects/object.js";
import { Translation } from "../../translation.js";
import { Asset } from "../../system/asset.js";

export enum TimelineOrientation {
  Horizontal = "horizontal",
  Vertical = "vertical",
}

export interface SectionTimeline {
  orientation: TimelineOrientation;
  updatedAt: Date;

  items: List<TimelineItem>;
}

export interface TimelineItem {
  id: string;
  lineageId: string;
  position: number;
  label: Translation;
  title: Translation;
  body: Nullable<Translation>;
  imageAlt: Nullable<Translation>;
  updatedAt: Date;

  asset: Nullable<Asset>;
}
