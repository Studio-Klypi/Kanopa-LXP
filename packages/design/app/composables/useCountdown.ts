import type { Callback, Nullable } from '@kanopa/types';

export default function useCountdown(
  callback: Callback,
  target: number = 60,
  delay: number = 1000,
) {
  const interval = ref<Nullable<NodeJS.Timeout>>(null);
  const remaining = ref<number>(target);

  function start() {
    if (interval.value) stop();
    interval.value = setInterval(async () => {
      if (remaining.value > 0) {
        remaining.value--;
        return;
      }

      await callback();
      stop();
    }, delay);
  }
  function stop() {
    if (!interval.value) return;
    clearInterval(interval.value);
    reset();
  }
  function reset() {
    interval.value = null;
    remaining.value = target;
  }

  onBeforeUnmount(stop);

  return { remaining, start };
}
