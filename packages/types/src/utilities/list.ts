import { List } from "../objects/object.js";

export class ArrayUtils {
  static add<T = unknown>(list: List<T>, ...values: List<T>) {
    list.push(...values);
  }

  static remove<T = unknown>(list: List<T>, ...values: List<T>) {
    for (const item of values) {
      const index = list.indexOf(item);
      if (index === -1) continue;
      list.splice(index, 1);
    }
  }
  static removeAt<T = unknown>(list: List<T>, index: number) {
    if (index < 0 || index >= list.length)
      throw new Error("Index is out of bound.");
    list.splice(index, 1);
  }

  static clone<T = unknown>(input: List<T>): List<T> {
    return [...input];
  }

  static includes<T>(list: List<T>, value: T): boolean {
    return list.includes(value);
  }
  static exists<T extends Record<string, unknown>>(
    list: List<T>,
    key: string,
    value: unknown,
  ): boolean {
    return !!list.find((item) => item[key] === value);
  }

  static shuffle<T = unknown>(input: List<T>): List<T> {
    const items = [...input];
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }

    return items;
  }
  static pick<T = unknown>(input: List<T>): T {
    return input[Math.floor(Math.random() * input.length)];
  }
}
