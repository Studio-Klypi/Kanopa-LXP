export default function useActiveStage() {
  const route = useRoute();
  const program = useActiveProgram();

  return computed(() => {
    const stages = program.value.draftVersion.stages;
    return stages.find(s => s.id === route.params.stageId as string)!;
  });
}
