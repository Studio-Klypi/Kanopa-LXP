export default function useActiveUser() {
  const { user } = storeToRefs(useAuth());
  if (!user.value) throw new Error('Should be authenticated.');
  return computed(() => user.value!);
}
