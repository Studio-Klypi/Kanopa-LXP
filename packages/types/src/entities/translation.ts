import { Language } from "./auth/user.js";

export type Translated<T = string> = Record<Language, T>;
export type Translation = Translated;
