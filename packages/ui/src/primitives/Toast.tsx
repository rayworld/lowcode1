import { useState, useEffect, useCallback } from 'react';
import { cn } from '../utils/cn';

// Persist toast state on globalThis so it survives HMR
const STORE_KEY = '__lowcode_toast_state__';
const LISTENER_KEY = '__lowcode_toast_listeners__';

interface Toast {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'error' | 'warning';
}

interface Listener {
  setState: (s: { toasts: Toast[] }) => void;
  key: string;
}

function getStore(): { toasts: Toast[] } {
  return ((globalThis as any)[STORE_KEY] ??= { toasts: [] });
}

function getListeners(): Listener[] {
  return ((globalThis as any)[LISTENER_KEY] ??= []);
}

const TOAST_LIMIT = 5;
const TOAST_REMOVE_DELAY = 4000;
let count = 0;

function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return `toast-${count}`;
}

function notifyAll() {
  const s = getStore();
  getListeners().forEach((l) => l.setState(s));
}

export function toast({ title, description, variant = 'default' }: Omit<Toast, 'id'>) {
  const store = getStore();
  const id = genId();
  store.toasts = [{ id, title, description, variant }, ...store.toasts].slice(0, TOAST_LIMIT);
  notifyAll();
  setTimeout(() => {
    store.toasts = store.toasts.filter((t) => t.id !== id);
    notifyAll();
  }, TOAST_REMOVE_DELAY);
  return id;
}

export function removeToast(id: string) {
  const store = getStore();
  store.toasts = store.toasts.filter((t) => t.id !== id);
  notifyAll();
}

const variantStyles: Record<string, string> = {
  default: 'bg-white border-gray-200 text-gray-900 shadow-lg',
  success: 'bg-green-50 border-green-200 text-green-800 shadow-lg',
  error: 'bg-red-50 border-red-200 text-red-800 shadow-lg',
  warning: 'bg-yellow-50 border-yellow-200 text-yellow-800 shadow-lg',
};

export function ToastContainer() {
  const [state, setState] = useState<{ toasts: Toast[] }>(getStore);

  useEffect(() => {
    const listener: Listener = { setState: (s) => setState({ ...s }), key: 'ToastContainer' };
    getListeners().push(listener);
    return () => {
      const arr = getListeners();
      const idx = arr.indexOf(listener);
      if (idx > -1) arr.splice(idx, 1);
    };
  }, []);

  if (state.toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col-reverse gap-2 pointer-events-none">
      {state.toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            'pointer-events-auto relative flex w-80 items-center justify-between gap-2 rounded-md border p-3 pr-8 transition-all',
            variantStyles[t.variant || 'default'],
          )}
        >
          <p className="text-sm font-semibold">{t.title}</p>
          {t.description && <p className="text-xs opacity-90">{t.description}</p>}
          <button
            onClick={() => removeToast(t.id)}
            className="absolute right-2 top-2 rounded-sm opacity-60 hover:opacity-100"
          >
            <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}
