import { useMediaQuery } from '@vueuse/core';
import { Theme } from '@kanopa/types';

export default function useTheme() {
  return computed<Theme>(() => {
    const preference = useColorMode().preference;

    switch (preference) {
      case 'light':
      case 'dark':
        return preference as Theme;
      case 'system':
        return useMediaQuery('(prefers-color-scheme: dark)').value
          ? Theme.Dark
          : Theme.Light;
      default:
        return Theme.Light;
    }
  });
}
