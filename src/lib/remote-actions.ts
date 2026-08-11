import { dataApi, ApiError } from '@/lib/api-client';
import { hydrateFromServer } from '@/lib/data-sync';
import { toast } from 'sonner';

/** Run a data-api mutation then refresh canonical server state into the store. */
export async function remoteMutation(label: string, payload: Record<string, unknown>) {
  try {
    await dataApi(payload);
    await hydrateFromServer();
  } catch (err) {
    const message = err instanceof ApiError ? err.message : `${label} failed`;
    toast.error(message);
    throw err;
  }
}
