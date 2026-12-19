import { Translation } from "../../translation.js";
import { List, Nullable } from "../../../objects/object.js";

export enum FileCategory {
  Pdf = "pdf",
  Image = "image",
  Document = "document",
  Spreadsheet = "spreadsheet",
  Presentation = "presentation",
  Archive = "archive",
  Video = "video",
  Audio = "audio",
}

export interface SectionUpload {
  instructions: Nullable<Translation>;
  acceptedTypes: List<FileCategory>;
  maxFiles: number;
  maxSizeMb: number;
  updatedAt: Date;
}
