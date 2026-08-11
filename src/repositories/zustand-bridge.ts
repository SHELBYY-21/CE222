import { useStore } from '@/lib/store';

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function nowIso(): string {
  return new Date().toISOString();
}

/** Direct access to Zustand state for repository layer */
export function getDataState() {
  return useStore.getState();
}

export function setDataState(partial: Partial<ReturnType<typeof getDataState>>) {
  useStore.setState(partial);
}

export function subscribeData(listener: (state: ReturnType<typeof getDataState>) => void) {
  return useStore.subscribe(listener);
}
