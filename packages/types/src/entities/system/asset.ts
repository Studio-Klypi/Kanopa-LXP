import { Nullable } from "../../objects/object.js";
import { User } from "../auth/user.js";

export enum AssetStatus {
  Pending = 'pending',
  Ready = 'ready',
  Failed = 'failed',
}

export enum AssetPurpose {
  ProgramCover = 'programCover',
  StageCover = 'stageCover',
  OrgBranding = 'orgBranding',
  SectionImage = 'sectionImage',
  SectionFile = 'sectionFile',
  LinkPreview = 'linkPreview',
  Submission = 'submission',
  PackageSource = 'packageSource',
  UserAvatar = 'userAvatar',
}

export enum AssetVisibility {
  Public = 'public',
  Private = 'private',
}

export interface Asset {
  id: string;
  purpose: AssetPurpose;
  visibility: AssetVisibility;
  originalName: string;
  mimeType: string;
  status: AssetStatus;
  width: Nullable<number>;
  height: Nullable<number>;
  size: number;
  durationSeconds: Nullable<number>;
  url: Nullable<string>;
  createdAt: Date;
  readyAt: Nullable<Date>;

  uploader: Nullable<User>;
}
