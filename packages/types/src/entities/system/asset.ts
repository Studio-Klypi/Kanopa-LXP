import { Nullable } from "../../objects/object.js";
import { User } from "../auth/user.js";

export enum AssetStatus {
  Pending = 'pending',
  Ready = 'ready',
}

export interface Asset {
  id: string;
  originalName: string;
  mimeType: string;
  status: AssetStatus;
  width: Nullable<number>;
  height: Nullable<number>;
  size: number;
  durationSeconds: Nullable<number>;
  createdAt: Date;

  uploader: Nullable<User>;
}
