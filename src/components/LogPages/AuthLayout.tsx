import { Link } from "react-router-dom";
import type { ReactNode } from "react";

/** Shared look for the log-in and sign-up pages */

export const authInputClass =
  "w-full px-4 py-2.5 rounded-xl bg-white ring-1 ring-gray-300 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition";

export const authButtonClass =
  "w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold shadow-lg shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-wait transition";

export const Spinner = () => (
  <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" aria-hidden="true" />
);

export const EyeIcon = ({ open }: { open: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {open ? (
      <>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ) : (
      <>
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </>
    )}
  </svg>
);

/** Password input with a show/hide button */
export const PasswordInput = ({
  id,
  value,
  onChange,
  show,
  onToggle,
  autoComplete,
  placeholder,
  minLength,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  show: boolean;
  onToggle: () => void;
  autoComplete: string;
  placeholder: string;
  minLength?: number;
}) => (
  <div className="relative">
    <input
      id={id}
      type={show ? "text" : "password"}
      required
      minLength={minLength}
      autoComplete={autoComplete}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`${authInputClass} pr-12`}
    />
    <button
      type="button"
      onClick={onToggle}
      aria-label={show ? "Hide password" : "Show password"}
      className="absolute inset-y-0 right-0 px-3.5 flex items-center text-gray-400 hover:text-gray-700"
    >
      <EyeIcon open={!show} />
    </button>
  </div>
);

const highlights = [
  "Track shared expenses in one place",
  "See instantly who owes whom",
  "Charts for every group",
];

/** Brand panel on the left (large screens), the page's content on the right */
const AuthLayout = ({ children }: { children: ReactNode }) => (
  <div className="min-h-screen grid lg:grid-cols-2 bg-gray-50">
    {/* Brand panel */}
    <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-600 to-indigo-700 p-12 text-white">
      <div className="absolute -right-24 -top-24 w-80 h-80 rounded-full bg-white/10" />
      <div className="absolute -left-16 -bottom-24 w-72 h-72 rounded-full bg-yellow-400/20" />

      <Link to="/" className="relative inline-flex items-center gap-3 w-fit" aria-label="ShareSpend home">
        <img src="/assets/logo/icon.svg" alt="" className="w-11 h-11" />
        <span className="text-2xl font-bold tracking-tight">ShareSpend</span>
      </Link>

      <div className="relative">
        <h2 className="text-4xl font-extrabold tracking-tight leading-tight">
          Split expenses.
          <br />
          <span className="text-yellow-300">Stay friends.</span>
        </h2>
        <ul className="mt-8 space-y-3 text-blue-50">
          {highlights.map((h) => (
            <li key={h} className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-white/15 flex items-center justify-center text-sm">✓</span>
              {h}
            </li>
          ))}
        </ul>
      </div>

      <img src="/assets/hands.png" alt="" className="relative self-end w-40 h-40 object-contain drop-shadow-xl" />
    </aside>

    <main className="flex flex-col px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between">
        <Link to="/" className="lg:invisible" aria-label="ShareSpend home">
          <img src="/assets/logo/logo-light.svg" alt="ShareSpend" className="h-10 w-auto" />
        </Link>
        <Link to="/" className="text-sm font-medium text-gray-600 hover:text-gray-900">
          ← Back to home
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center py-10">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </main>
  </div>
);

export default AuthLayout;
