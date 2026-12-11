function countMatches(value: string, regex: RegExp) {
  return value.match(regex)?.length ?? 0;
}

export default function usePasswordLevel(password: Ref<string | undefined>) {
  return computed(() => {
    const value = password.value ?? '';
    const length = value.length;

    const counts = {
      lower: countMatches(value, /[a-z]/g),
      upper: countMatches(value, /[A-Z]/g),
      digit: countMatches(value, /\d/g),
      special: countMatches(value, /[^A-Za-z0-9]/g),
    };
    const hasEachClass = Object.values(counts).every(count => count >= 1);
    const hasValidLength = length >= 10 && length <= 32;

    if (!hasEachClass || !hasValidLength) return 1;
    if (length < 12) return 2;
    if (length < 16) return 3;

    const hasEachClassTwice = Object.values(counts).every(count => count >= 2);
    return hasEachClassTwice ? 4 : 3;
  });
}
