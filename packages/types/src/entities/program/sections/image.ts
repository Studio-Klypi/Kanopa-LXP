import { Asset } from "../../system/asset.js";
import { Translation } from "../../translation.js";
import { Nullable } from "../../../objects/object.js";

export interface SectionImage {
  alt: Nullable<Translation>;
  caption: Nullable<Translation>;
  decorative: boolean;
  updatedAt: Date;

  asset: Asset;
}
