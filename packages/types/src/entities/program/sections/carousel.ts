import { List, Nullable } from "../../../objects/object.js";
import { Asset } from "../../system/asset.js";
import { Translation } from "../../translation.js";

export interface SectionCarousel {
  loop: boolean;
  updatedAt: Date;

  slides: List<CarouselSlide>;
}

export interface CarouselSlide {
  id: string;
  lineageId: string;
  position: number;
  alt: Nullable<Translation>;
  decorative: boolean;
  title: Nullable<Translation>;
  body: Nullable<Translation>;
  updatedAt: Date;

  asset: Nullable<Asset>;
}
