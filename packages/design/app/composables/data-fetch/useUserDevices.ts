import type { ApiResponse, App, Device, List } from '@kanopa/types';

export default function useUserDevices(app: App) {
  const apiUrl = useRuntimeConfig().public.api.url;
  const subdomain = useSubdomain();

  const controller = new AbortController();

  const loading = ref<boolean>(false);
  const devices = ref<List<Device>>([]);
  const disconnecting = ref<List<string>>([]);
  const disconnectingAll = computed(
    () => disconnecting.value.length === devices.value.length,
  );
  const forgetting = ref<List<string>>([]);

  async function load() {
    if (loading.value) controller.abort();
    loading.value = true;

    try {
      const response = await $fetch<ApiResponse<List<Device>>>(
        `${apiUrl}/auth/devices`,
        {
          credentials: 'include',
          headers: {
            'x-app': app,
            ...(subdomain.value && { 'x-organization': subdomain.value }),
          },
          signal: controller.signal,
        },
      );

      devices.value = response.data;
    }
    catch (e) {
      console.error(e);
    }
    finally {
      loading.value = false;
    }
  }
  async function disconnect(id: string) {
    if (disconnecting.value.includes(id)) return;
    disconnecting.value.push(id);

    try {
      await $fetch(`${apiUrl}/auth/devices/disconnect/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'x-app': app,
          ...(subdomain.value && { 'x-organization': subdomain.value }),
        },
      });
      devices.value = devices.value.map(device =>
        device.id === id
          ? {
              ...device,
              connected: false,
            }
          : device,
      );
    }
    catch (e) {
      console.error(e);
    }
    finally {
      disconnecting.value.splice(disconnecting.value.indexOf(id), 1);
    }
  }
  async function disconnectAll() {
    if (disconnectingAll.value) return;
    disconnecting.value = devices.value.reduce<List<string>>((acc, curr) => {
      acc = [...acc, curr.id];
      return acc;
    }, []);

    try {
      await $fetch(`${apiUrl}/auth/devices/disconnect/all`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'x-app': app,
          ...(subdomain.value && { 'x-organization': subdomain.value }),
        },
      });
      await load();
    }
    catch (e) {
      console.error(e);
    }
    finally {
      disconnecting.value = [];
    }
  }
  async function forget(id: string) {
    if (forgetting.value.includes(id)) return;
    forgetting.value.push(id);

    try {
      await $fetch(`${apiUrl}/auth/devices/forget/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'x-app': app,
          ...(subdomain.value && { 'x-organization': subdomain.value }),
        },
      });

      devices.value = devices.value.filter(device => device.id !== id);
    }
    catch (e) {
      console.error(e);
    }
    finally {
      forgetting.value.slice(forgetting.value.indexOf(id), 1);
    }
  }

  onMounted(load);

  return {
    loading,
    disconnecting,
    disconnectingAll,
    forgetting,
    devices,
    disconnectAll,
    disconnect,
    forget,
  };
}
