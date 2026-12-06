import type { Organization } from '@kanopa/types';

export default function useOrganizationTheme(
  input: MaybeRefOrGetter<Organization>,
) {
  const organization = toValue(input);

  if (import.meta.server) return;

  document.documentElement.style.setProperty(
    '--primary',
    organization.accentColor,
  );
}
