import { watchDebounced } from '@vueuse/core';

export type AutosaveStatus = 'idle' | 'invalid' | 'saving' | 'saved' | 'error';

interface UseAutosaveOptions<T> {
  validate: (values: T) => boolean | Promise<boolean>;
  debounce?: number;
}

export default function useAutosave<T>(
  source: () => T,
  save: (values: T) => Promise<boolean>,
  options: UseAutosaveOptions<T>,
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
      const valid = await validate(values);
      if (!valid) {
        status.value = 'invalid';
        return;
      }

      status.value = 'saving';
      const ok = await save(values);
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
