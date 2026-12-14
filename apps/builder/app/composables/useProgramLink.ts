export default function useProgramLink(path: string) {
  const program = useActiveProgram();

  return computed(() => `/${program.value.id}/${path.startsWith('/') ? path.substring(1) : path}`);
}
