import { Decimal } from '@/lib/decimal';
import { deadMoneyRepository } from '@/repositories/dead-money.repository';
import type { DeadMoney, DeadMoneyStatus } from '@/domain/models';
import type { DeadMoney as LegacyDeadMoney } from '@/lib/types';

export const deadMoneyService = {
  list(includeArchived = false) {
    const items = deadMoneyRepository.findAll();
    return includeArchived ? items : items.filter((d) => !d.isArchived);
  },

  getById(id: string) {
    return deadMoneyRepository.findById(id);
  },

  create(input: Omit<LegacyDeadMoney, 'id' | 'createdAt' | 'updatedAt'>) {
    return deadMoneyRepository.create({
      platform: input.platform,
      email: input.email,
      password: input.password,
      phone: input.phone,
      owner: input.owner,
      expectedAmount: Decimal.fromNumber(input.expectedAmount),
      currency: 'THB',
      expectedRelease: input.expectedRelease,
      deadMoneyStatus: input.status,
      notes: input.notes,
      isArchived: input.isArchived ?? false,
      status: 'active',
    });
  },

  update(id: string, data: Partial<LegacyDeadMoney>) {
    const patch: Partial<DeadMoney> = {};
    if (data.platform !== undefined) patch.platform = data.platform;
    if (data.email !== undefined) patch.email = data.email;
    if (data.password !== undefined) patch.password = data.password;
    if (data.phone !== undefined) patch.phone = data.phone;
    if (data.owner !== undefined) patch.owner = data.owner;
    if (data.expectedAmount !== undefined) patch.expectedAmount = Decimal.fromNumber(data.expectedAmount);
    if (data.expectedRelease !== undefined) patch.expectedRelease = data.expectedRelease;
    if (data.status !== undefined) patch.deadMoneyStatus = data.status as DeadMoneyStatus;
    if (data.notes !== undefined) patch.notes = data.notes;
    return deadMoneyRepository.update(id, patch);
  },

  delete(id: string) {
    deadMoneyRepository.softDelete(id);
  },

  archive(id: string) {
    deadMoneyRepository.archive(id);
  },

  getTotalExpected() {
    return Decimal.sum(deadMoneyRepository.findActive().map((d) => d.expectedAmount));
  },

  search(query: string, status?: DeadMoneyStatus) {
    const q = query.toLowerCase();
    return this.list().filter((d) => {
      if (status && d.deadMoneyStatus !== status) return false;
      if (!q) return true;
      return (
        d.platform.toLowerCase().includes(q) ||
        d.owner.toLowerCase().includes(q) ||
        d.email.toLowerCase().includes(q)
      );
    });
  },
};
