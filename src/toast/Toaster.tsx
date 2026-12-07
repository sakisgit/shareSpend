import { useEffect, useState } from "react";
import { dismissToast, subscribeToasts, type Toast } from "./toast";

const styles = {
  success: { ring: "ring-emerald-200", icon: "bg-emerald-500", path: <polyline points="20 6 9 17 4 12" /> },
  error: {
    ring: "ring-red-200",
    icon: "bg-red-500",
    path: (
      <>
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </>
    ),
  },
  info: {
    ring: "ring-blue-200",
    icon: "bg-blue-500",
    path: (
      <>
        <line x1="12" y1="16" x2="12" y2="11" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </>
    ),
  },
};

const ToastItem = ({ toast }: { toast: Toast }) => {
  const s = styles[toast.type];

  return (
    <div
      role={toast.type === "error" ? "alert" : "status"}
      className={`pointer-events-auto w-full sm:w-96 flex items-start gap-3 p-4 rounded-xl bg-white shadow-lg ring-1 ${s.ring} animate-toast-in`}
    >
      <span className={`mt-0.5 w-6 h-6 shrink-0 rounded-full ${s.icon} text-white flex items-center justify-center`}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {s.path}
        </svg>
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-gray-900">{toast.title}</p>
        {toast.description && <p className="mt-0.5 text-sm text-gray-600">{toast.description}</p>}
      </div>
      <button
        type="button"
        onClick={() => dismissToast(toast.id)}
        aria-label="Dismiss"
        className="shrink-0 -m-1 p-1 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>
  );
};

// Renders the toast stack; mount once at the app root
const Toaster = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  useEffect(() => subscribeToasts(setToasts), []);

  return (
    <div
      aria-live="polite"
      className="fixed z-[100] inset-x-0 bottom-0 sm:inset-x-auto sm:right-0 p-4 sm:p-6 flex flex-col items-center sm:items-end gap-2 pointer-events-none"
    >
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} />
      ))}
    </div>
  );
};

export default Toaster;
