import { List, Nullable } from "../../../objects/object.js";
import { Translation } from "../../translation.js";

export enum FormFieldType {
  ShortText = "shortText",
  LongText = "longText",
  SingleChoice = "singleChoice",
  MultipleChoice = "multipleChoice",
  Dropdown = "dropdown",
  Scale = "scale",
  YesNo = "yesNo",
  Number = "number",
  Date = "date",
}

export enum FormFieldScaleTemplate {
  Satisfaction = "satisfaction",
  Numeric = "numeric",
  Evaluation = "evaluation",
  Alphabetic = "alphabetic",
}

export interface SectionForm {
  intro: Nullable<Translation>;
  allowEdit: boolean;
  updatedAt: Date;

  pages: List<FormPage>;
}

export interface FormPage {
  id: string;
  lineageId: string;
  position: number;
  title: Nullable<Translation>;
  description: Nullable<Translation>;
  updatedAt: Date;

  fields: List<FormField>;
}

export interface FormField {
  id: string;
  lineageId: string;
  position: number;
  type: FormFieldType;
  label: Translation;
  help: Nullable<Translation>;
  required: boolean;
  scaleMin: Nullable<number>;
  scaleMax: Nullable<number>;
  scaleMinLabel: Nullable<Translation>;
  scaleMaxLabel: Nullable<Translation>;
  scaleTemplate: Nullable<FormFieldScaleTemplate>;
  numberMin: Nullable<number>;
  numberMax: Nullable<number>;
  updatedAt: Date;

  options: List<FormFieldOption>;
}

export interface FormFieldOption {
  id: string;
  lineageId: string;
  position: number;
  label: Translation;
  updatedAt: Date;
}
