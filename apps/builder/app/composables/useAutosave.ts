import { watchDebounced } from '@vueuse/core';

export type AutosaveStatus = 'idle' | 'invalid' | 'saving' | 'saved' | 'error';

interface UseAutosaveOptions<T, V> {
  // returns the validated payload on success, or `false` when invalid —
  // this is what lets `save` require a stricter type than the raw `source`
  validate: (values: T) => V | false | Promise<V | false>;
  debounce?: number;
}

export default function useAutosave<T, V = T>(
  source: () => T,
  save: (values: V) => Promise<boolean>,
  options: UseAutosaveOptions<T, V>,
) {
  const { validate, debounce = 500 } = options;

  const status = ref<AutosaveStatus>('idle');
  const error = ref<unknown>(null);

  let queued: T | null = null;
  let running = false;

  async function run(values: T) {
    if (running) {
      queued = values;
      return;
    }

    running = true;
    error.value = null;

    try {
      const validated = await validate(values);
      if (validated === false) {
        status.value = 'invalid';
        return;
      }

      status.value = 'saving';
      const ok = await save(validated);
      status.value = ok ? 'saved' : 'error';
    }
    catch (err) {
      error.value = err;
      status.value = 'error';
    }
    finally {
      running = false;

      if (queued) {
        const next = queued;
        queued = null;
        await run(next);
      }
    }
  }

  watchDebounced(
    source,
    values => run(structuredClone(toRaw(values))),
    { deep: true, debounce },
  );

  return { status: readonly(status), error: readonly(error) };
}
