import { Language } from "./auth/user.js";
import { Nullable } from "../objects/object.js";

export type Translated<T = string> = Record<Language, Nullable<T> | undefined>;
export type Translation = Translated;
