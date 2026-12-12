import { List, Nullable } from "../../../objects/object.js";
import { Translation } from "../../translation.js";

export interface SectionTaskList {
  updatedAt: Date;

  tasks: List<TaskItem>;
}

export interface TaskItem {
  id: string;
  lineageId: string;
  position: number;
  label: Translation;
  description: Nullable<Translation>;
  required: boolean;
  updatedAt: Date;
}
