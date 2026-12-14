export default function useActiveOrganization() {
  const { organization } = storeToRefs(useAuth());
  if (!organization.value) navigateTo('/organizations');
  return computed(() => organization.value!);
}
