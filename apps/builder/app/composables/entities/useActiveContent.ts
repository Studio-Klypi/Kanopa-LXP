export default function useActiveContent() {
  const route = useRoute();
  const stage = useActiveStage();

  return computed(() => {
    return stage.value.contents.find(c => c.id === (route.params.contentId as string))!;
  });
}
