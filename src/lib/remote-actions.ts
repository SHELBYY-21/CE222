import { dataApi, ApiError } from '@/lib/api-client';
import { hydrateFromServer } from '@/lib/data-sync';
import { toast } from 'sonner';

async function withRemoteSync(label: string, fn: () => Promise<void>) {
  try {
    await fn();
    await hydrateFromServer();
  } catch (err) {
    const message = err instanceof ApiError ? err.message : `${label} failed`;
    toast.error(message);
    throw err;
  }
}

export async function remoteBankCreate(data: Record<string, unknown>) {
  await withRemoteSync('Bank create', () => dataApi({ collection: 'bank_accounts', action: 'create', data }));
}

export async function remoteBankUpdate(id: string, data: Record<string, unknown>) {
  await withRemoteSync('Bank update', () => dataApi({ collection: 'bank_accounts', action: 'update', id, data }));
}

export async function remoteBankDelete(id: string) {
  await withRemoteSync('Bank delete', () => dataApi({ collection: 'bank_accounts', action: 'soft_delete', id }));
}

export async function remoteBankToggleFavorite(id: string, isFavorite: boolean) {
  await withRemoteSync('Bank update', () =>
    dataApi({ collection: 'bank_accounts', action: 'update', id, data: { isFavorite: !isFavorite } })
  );
}

export async function remoteTransactionCreate(data: Record<string, unknown>) {
  await withRemoteSync('Transaction create', () => dataApi({ collection: 'transactions', action: 'create', data }));
}

export async function remoteTransactionUpdate(id: string, data: Record<string, unknown>) {
  await withRemoteSync('Transaction update', () => dataApi({ collection: 'transactions', action: 'update', id, data }));
}

export async function remoteTransactionDelete(id: string) {
  await withRemoteSync('Transaction delete', () => dataApi({ collection: 'transactions', action: 'soft_delete', id }));
}

export async function remoteDeadMoneyCreate(data: Record<string, unknown>) {
  await withRemoteSync('Dead money create', () => dataApi({ collection: 'dead_money', action: 'create', data }));
}

export async function remoteDeadMoneyUpdate(id: string, data: Record<string, unknown>) {
  await withRemoteSync('Dead money update', () => dataApi({ collection: 'dead_money', action: 'update', id, data }));
}

export async function remoteDeadMoneyDelete(id: string) {
  await withRemoteSync('Dead money delete', () => dataApi({ collection: 'dead_money', action: 'soft_delete', id }));
}

export async function remoteDeadMoneyArchive(id: string) {
  await withRemoteSync('Dead money archive', () =>
    dataApi({ collection: 'dead_money', action: 'update', id, data: { isArchived: true, deadMoneyStatus: 'released' } })
  );
}

export async function remoteTaskCreate(data: Record<string, unknown>) {
  await withRemoteSync('Task create', () => dataApi({ collection: 'tasks', action: 'create', data }));
}

export async function remoteTaskUpdate(id: string, data: Record<string, unknown>) {
  await withRemoteSync('Task update', () => dataApi({ collection: 'tasks', action: 'update', id, data }));
}

export async function remoteTaskDelete(id: string) {
  await withRemoteSync('Task delete', () => dataApi({ collection: 'tasks', action: 'soft_delete', id }));
}
