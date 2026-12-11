import type { Organization } from '@kanopa/types';

export default function useOrganizationTheme(
  input: MaybeRefOrGetter<Organization>,
) {
  if (import.meta.server) return;

  const vars = useOrganizationThemeVars(input);

  watchEffect(() => {
    for (const [property, value] of Object.entries(vars.value))
      document.documentElement.style.setProperty(property, value);
  });
}
