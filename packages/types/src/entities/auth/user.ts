import { List, Nullable } from "../../objects/object.js";
import { UserOrganization } from "../organization/organization.js";
import { Asset } from "../system/asset.js";

export enum Language {
  French = "fr",
  English = "en",
  German = "de",
  Spanish = "es",
  Japanese = "ja",
}
export enum Theme {
  System = "system",
  Light = "light",
  Dark = "dark",
}
export enum NotificationChannel {
  Push = "push",
  Email = "email",
}

export interface UserPreference {
  lang: Language;
  theme: Theme;
  timezone: string;
  notificationsEnabled: boolean;
  notificationChannels: List<NotificationChannel>;
  showEmail: boolean;
  showPhone: boolean;
  showLinkedin: boolean;
  updatedAt: Date;
}

export interface UserName {
  first: string;
  last: string;
  full: string;
  initials: string;
}

export interface UserContacts {
  email: string;
  phone: Nullable<string>;
  linkedin: Nullable<string>;
}

export interface User {
  id: string;
  name: UserName;
  contacts: UserContacts;
  active: boolean;
  avatar: Nullable<Asset>;
  emailVerifiedAt: Nullable<Date>;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Nullable<Date>;

  preferences: UserPreference;
  organizations: List<UserOrganization>;
}
