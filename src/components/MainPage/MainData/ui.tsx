import { useEffect, type ReactNode } from "react";

/** Shared look for the "My group" page */

export const inputClass =
  "w-full px-3.5 py-2.5 rounded-xl bg-white ring-1 ring-gray-300 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed";

export const labelClass = "block text-sm font-medium text-gray-700 mb-1.5";

export const Card = ({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) => (
  <section id={id} className={`bg-white rounded-2xl ring-1 ring-gray-200 shadow-sm ${className}`}>{children}</section>
);

type Variant = "primary" | "secondary" | "danger" | "dangerSolid" | "ghost" | "success";

const variants: Record<Variant, string> = {
  primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm shadow-blue-600/20",
  secondary: "bg-white text-gray-800 ring-1 ring-gray-300 hover:bg-gray-50",
  danger: "bg-white text-red-600 ring-1 ring-red-200 hover:bg-red-50",
  dangerSolid: "bg-red-600 text-white hover:bg-red-700 shadow-sm shadow-red-600/20",
  ghost: "text-gray-600 hover:bg-gray-100",
  success: "bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-600/20",
};

export const Button = ({
  children,
  onClick,
  variant = "primary",
  type = "button",
  disabled = false,
  small = false,
  title,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: Variant;
  type?: "button" | "submit";
  disabled?: boolean;
  small?: boolean;
  title?: string;
  className?: string;
}) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    title={title}
    aria-label={title}
    className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed ${
      small ? "px-3 py-1.5 text-sm" : "px-4 py-2.5 text-sm"
    } ${variants[variant]} ${className}`}
  >
    {children}
  </button>
);

export const Modal = ({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) => {
  // Close with Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 -mr-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
};

export const formatEuro = (n: number) =>
  n.toLocaleString("el-GR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + "\u00A0€"; // never split "€" onto its own line

export const parseAmount = (s: string) => parseFloat(String(s).replace(",", ".")) || 0;

/** Grey pulsing placeholder shown while data loads */
export const Skeleton = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-lg bg-gray-200/80 ${className}`} aria-hidden="true" />
);

// A stable colour per category, so the same category always looks the same
const badgeColors = [
  "bg-blue-100 text-blue-700",
  "bg-orange-100 text-orange-700",
  "bg-emerald-100 text-emerald-700",
  "bg-violet-100 text-violet-700",
  "bg-pink-100 text-pink-700",
  "bg-amber-100 text-amber-700",
  "bg-cyan-100 text-cyan-700",
];
export const categoryColor = (category: string) => {
  const key = category.trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return badgeColors[hash % badgeColors.length];
};

/** Coloured square with the category's first letter */
export const CategoryBadge = ({ category, className = "w-10 h-10" }: { category: string; className?: string }) => (
  <span
    className={`shrink-0 rounded-xl flex items-center justify-center text-sm font-bold ${categoryColor(category)} ${className}`}
    title={category}
    aria-hidden="true"
  >
    {category.trim().charAt(0).toUpperCase() || "?"}
  </span>
);

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** "Today", "Yesterday", "3 days ago", then the date itself after a week */
export const relativeDate = (date: Date | string | undefined, now = new Date()) => {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  const days = Math.round((startOfDay(now) - startOfDay(d)) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    ...(d.getFullYear() !== now.getFullYear() && { year: "numeric" }),
  });
};
