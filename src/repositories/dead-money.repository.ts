import { Decimal } from '@/lib/decimal';
import type { DeadMoney } from '@/domain/models';
import type { DeadMoneyRepository } from './interfaces';
import { getDataState, setDataState, uid, nowIso } from './zustand-bridge';
import type { DeadMoney as LegacyDeadMoney } from '@/lib/types';

function toLegacy(dm: DeadMoney): LegacyDeadMoney {
  return {
    id: dm.id,
    platform: dm.platform,
    email: dm.email,
    password: dm.password,
    phone: dm.phone,
    owner: dm.owner,
    expectedAmount: Decimal.toNumber(dm.expectedAmount),
    expectedRelease: dm.expectedRelease,
    status: dm.deadMoneyStatus as LegacyDeadMoney['status'],
    notes: dm.notes,
    isArchived: dm.isArchived,
    createdAt: dm.createdAt,
    updatedAt: dm.updatedAt,
  };
}

function getItems(): DeadMoney[] {
  const state = getDataState();
  return (state.domainDeadMonies ?? []).filter((d) => d.status !== 'deleted');
}

function sync(items: DeadMoney[]) {
  setDataState({ domainDeadMonies: items, deadMonies: items.map(toLegacy) });
}

export const deadMoneyRepository: DeadMoneyRepository = {
  findAll() {
    return getItems();
  },

  findActive() {
    return getItems().filter((d) => !d.isArchived && d.status === 'active');
  },

  findById(id) {
    return getItems().find((d) => d.id === id);
  },

  create(input) {
    const ts = nowIso();
    const item: DeadMoney = {
      ...input,
      id: uid(),
      createdAt: ts,
      updatedAt: ts,
      status: input.status ?? 'active',
      currency: input.currency ?? 'THB',
      isArchived: input.isArchived ?? false,
    };
    sync([...getItems(), item]);
    return item;
  },

  update(id, data) {
    const items = getItems();
    const idx = items.findIndex((d) => d.id === id);
    if (idx === -1) return undefined;
    items[idx] = { ...items[idx], ...data, updatedAt: nowIso() };
    sync(items);
    return items[idx];
  },

  softDelete(id) {
    this.update(id, { status: 'deleted' });
  },

  archive(id) {
    this.update(id, { isArchived: true, status: 'archived' });
  },
};
