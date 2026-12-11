import { formatDate } from 'date-fns';
import { fr } from 'date-fns/locale';

function resolveLocale() {
  const locale = useNuxtApp().$i18n.locale.value;

  switch (locale) {
    case 'fr':
      return fr;
  }
}

export default function useFormattedDate(date: Date, format: string) {
  return formatDate(date, format, { locale: resolveLocale() });
}
