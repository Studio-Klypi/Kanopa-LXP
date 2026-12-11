export default function useExternalNavigation(path: string) {
  if (import.meta.server) return;
  window.location.href = path;
}
