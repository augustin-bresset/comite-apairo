// Mini bus de toasts, consommé par le composant <Toasts/>.
let nextId = 1;
export const toastBus = {
  items: [],
  listeners: new Set(),
  subscribe(fn) { toastBus.listeners.add(fn); return () => toastBus.listeners.delete(fn); },
  notify() { toastBus.listeners.forEach((fn) => fn()); },
};

export function toast(msg, isErr) {
  const item = { id: nextId++, msg, isErr: !!isErr };
  toastBus.items = [...toastBus.items, item];
  toastBus.notify();
  setTimeout(() => {
    toastBus.items = toastBus.items.filter((t) => t.id !== item.id);
    toastBus.notify();
  }, 4200);
}
