import { List, Nullable } from "../../../objects/object.js";
import { Translation } from "../../translation.js";
import { Asset } from "../../system/asset.js";

export enum QuizQuestionType {
  SingleChoice = "singleChoice",
  MultipleChoice = "multipleChoice",
  TrueFalse = "trueFalse",
}

export interface SectionQuiz {
  intro: Nullable<Translation>;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  updatedAt: Date;

  questions: List<QuizQuestion>;
}

export interface QuizQuestion {
  id: string;
  lineageId: string;
  position: number;
  type: QuizQuestionType;
  prompt: Translation;
  required: boolean;
  explanation: Nullable<Translation>;
  imageAlt: Nullable<Translation>;
  updatedAt: Date;

  asset: Nullable<Asset>;
  options: List<QuizQuestionOption>;
}

export interface QuizQuestionOption {
  id: string;
  lineageId: string;
  position: number;
  label: Translation;
  isCorrect: boolean;
  updatedAt: Date;
}
