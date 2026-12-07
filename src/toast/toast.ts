// Tiny global toast store: callable from anywhere (components, context, services)
export type ToastType = "success" | "error" | "info";

export interface Toast {
  id: number;
  type: ToastType;
  title: string;
  description?: string;
}

type Listener = (toasts: Toast[]) => void;

let toasts: Toast[] = [];
let nextId = 1;
const listeners = new Set<Listener>();

const emit = () => listeners.forEach((l) => l(toasts));

export const dismissToast = (id: number) => {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
};

const show = (type: ToastType, title: string, description?: string) => {
  const id = nextId++;
  // Keep at most 4 on screen
  toasts = [...toasts, { id, type, title, description }].slice(-4);
  emit();
  setTimeout(() => dismissToast(id), type === "error" ? 6000 : 4000);
  return id;
};

export const toast = {
  success: (title: string, description?: string) => show("success", title, description),
  error: (title: string, description?: string) => show("error", title, description),
  info: (title: string, description?: string) => show("info", title, description),
};

export const subscribeToasts = (listener: Listener) => {
  listeners.add(listener);
  listener(toasts);
  return () => {
    listeners.delete(listener);
  };
};
