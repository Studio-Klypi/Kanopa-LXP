import { List } from "../objects/object.js";
import { ArrayUtils } from "./list.js";
import { PASSWORD_REGEX } from "../constants/regex.js";

interface RandomStringConfig {
  length: number;
  lowerCase?: boolean;
  upperCase?: boolean;
  numbers?: boolean;
  specials?: boolean;
}

export class StringUtils {
  private static LETTERS = "abcdefghijklmnopqrstuvwxyz";
  private static NUMBERS = "0123456789";
  private static SPECIAL = "!@#$%^&*()-_=+[]{}";

  private static computeConfig(config: RandomStringConfig): string {
    let chars = "";

    if (config.length < 1) throw new Error("Length should be greater than 1.");
    if (
      !config.lowerCase &&
      !config.upperCase &&
      !config.numbers &&
      !config.specials
    )
      throw new Error("Invalid chars configuration.");

    if (config.lowerCase) chars += this.LETTERS;
    if (config.upperCase) chars += this.LETTERS.toUpperCase();
    if (config.numbers) chars += this.NUMBERS;
    if (config.specials) chars += this.SPECIAL;

    return chars;
  }
  static random(config: RandomStringConfig): string {
    const availableChars = this.computeConfig(config);
    const chars: List<string> = [];

    for (let i = 0; i < config.length; ++i)
      chars.push(
        availableChars[Math.floor(Math.random() * availableChars.length)],
      );

    return chars.join("");
  }

  static toSlug(input: string): string {
    const sum = [...input].reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const slug = input
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    return `${sum}-${slug}`;
  }

  static replace(
    input: string,
    values: Record<string, string | number | boolean>,
  ): string {
    let result = input;
    Object.entries(values).forEach(([key, value]) => {
      result = result.replaceAll(`{${key}}`, value.toString());
    });

    return result;
  }

  static password(length: number = 16): string {
    if (length < 8 || length > 32)
      throw new Error("Password length must be between 8 and 32 characters.");

    const required = [
      ArrayUtils.pick(this.LETTERS.split("")),
      ArrayUtils.pick(this.LETTERS.toUpperCase().split("")),
      ArrayUtils.pick(this.NUMBERS.split("")),
      ArrayUtils.pick(this.SPECIAL.split("")),
    ];
    const rest = Array.from({ length: length - required.length }, () =>
      ArrayUtils.pick(
        this.computeConfig({
          length,
          lowerCase: true,
          upperCase: true,
          numbers: true,
          specials: true,
        }).split(""),
      ),
    );

    const password = ArrayUtils.shuffle([...required, ...rest]).join("");
    return PASSWORD_REGEX.test(password) ? password : this.password(length);
  }
}
