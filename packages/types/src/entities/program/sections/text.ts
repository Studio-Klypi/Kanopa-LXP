import { Translated, Translation } from "../../translation.js";

export interface SectionText {
  body: Translation;
  wordCount: Translated<number>;
  updatedAt: Date;
}
