import { Asset } from "../../system/asset.js";
import { Translation } from "../../translation.js";
import { Nullable } from "../../../objects/object.js";

export interface SectionFile {
  label: Nullable<Translation>;
  description: Nullable<Translation>;
  allowDownload: boolean;
  updatedAt: Date;

  asset: Asset;
}
