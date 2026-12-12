import { Translated, Translation } from "../../translation.js";
import { Nullable } from "../../../objects/object.js";
import { Asset } from "../../system/asset.js";

export enum LinkDisplay {
  Button = "button",
  Card = "card",
}
export enum LinkTarget {
  Self = "self",
  Blank = "blank",
}

export function mapLinkTarget(target: LinkTarget): "_self" | "_blank" {
  switch (target) {
    case LinkTarget.Self:
      return "_self";
    default:
      return "_blank";
  }
}

export interface SectionLink {
  url: string;
  urlByLang: Nullable<Translated>;
  label: Nullable<Translation>;
  description: Nullable<Translation>;
  display: LinkDisplay;
  target: LinkTarget;
  ogTitle: Nullable<Translation>;
  ogDescription: Nullable<Translation>;
  ogSiteName: Nullable<Translation>;
  fetchedAt: Nullable<Date>;
  updatedAt: Date;

  ogImageAsset: Nullable<Asset>;
}
