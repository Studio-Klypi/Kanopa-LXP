import { Nullable } from "../../objects/object.js";
import { Content, Stage } from "./program.js";

export enum UnlockConditionType {
  RelativeDays = "relativeDays",
  Completion = "completion",
}

export interface UnlockCondition {
  id: string;
  type: UnlockConditionType;
  days: Nullable<number>;
  createdAt: Date;
  updatedAt: Date;

  stage: Nullable<Stage>;
  content: Nullable<Content>;
  requiredStage: Nullable<Stage>;
  requiredContent: Nullable<Content>;
}
