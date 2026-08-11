import type { Notification } from '@/domain/models';
import type { NotificationRepository } from './interfaces';
import { getDataState, setDataState, uid, nowIso } from './zustand-bridge';
import type { Notification as LegacyNotification } from '@/lib/types';

function toLegacy(n: Notification): LegacyNotification {
  return {
    id: n.id,
    title: n.title,
    message: n.message,
    type: n.notificationType,
    isRead: n.isRead,
    createdAt: n.createdAt,
  };
}

function getNotifications(): Notification[] {
  const state = getDataState();
  return (state.domainNotifications ?? []).filter((n) => n.status !== 'deleted');
}

function sync(items: Notification[]) {
  setDataState({ domainNotifications: items, notifications: items.map(toLegacy) });
}

export const notificationRepository: NotificationRepository = {
  findAll() {
    return getNotifications();
  },

  findActive() {
    return getNotifications();
  },

  findById(id) {
    return getNotifications().find((n) => n.id === id);
  },

  create(input) {
    const ts = nowIso();
    const item: Notification = {
      ...input,
      id: uid(),
      createdAt: ts,
      updatedAt: ts,
      status: input.status ?? 'active',
      isRead: input.isRead ?? false,
    };
    sync([item, ...getNotifications()]);
    return item;
  },

  update(id, data) {
    const items = getNotifications();
    const idx = items.findIndex((n) => n.id === id);
    if (idx === -1) return undefined;
    items[idx] = { ...items[idx], ...data, updatedAt: nowIso() };
    sync(items);
    return items[idx];
  },

  softDelete(id) {
    this.update(id, { status: 'deleted' });
  },

  markRead(id) {
    this.update(id, { isRead: true });
  },

  markAllRead() {
    const items = getNotifications().map((n) => ({ ...n, isRead: true, updatedAt: nowIso() }));
    sync(items);
  },
};
