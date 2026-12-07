import { Link } from "react-router-dom";
import { useState, type ReactNode } from "react";
import type { Provider } from "@supabase/supabase-js";
import { supabase } from "../../supabaseClient/supabaseClient";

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

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A12 12 0 0 0 12 24z" />
    <path fill="#FBBC05" d="M5.27 14.29A7.2 7.2 0 0 1 4.89 12c0-.8.14-1.57.38-2.29V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.09z" />
    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z" />
  </svg>
);

const AppleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M16.37 12.73c-.03-2.6 2.12-3.85 2.22-3.91-1.21-1.77-3.09-2.01-3.76-2.04-1.6-.16-3.12.94-3.93.94-.81 0-2.06-.92-3.39-.89-1.74.03-3.35 1.01-4.25 2.57-1.81 3.14-.46 7.79 1.3 10.34.86 1.25 1.89 2.65 3.23 2.6 1.3-.05 1.79-.84 3.36-.84 1.57 0 2.01.84 3.38.81 1.4-.02 2.28-1.27 3.13-2.52.99-1.45 1.39-2.85 1.42-2.92-.03-.01-2.72-1.04-2.75-4.14zM13.79 5.1c.71-.87 1.2-2.07 1.06-3.27-1.03.04-2.28.69-3.02 1.55-.66.76-1.24 1.99-1.09 3.16 1.15.09 2.33-.58 3.05-1.44z" />
  </svg>
);

const providers: { id: Provider; name: string; icon: ReactNode }[] = [
  { id: "google", name: "Google", icon: <GoogleIcon /> },
  { id: "apple", name: "Apple", icon: <AppleIcon /> },
];

/** "Continue with Google / Apple", then an "or" divider before the email form */
export const OAuthButtons = () => {
  const [pending, setPending] = useState<Provider | null>(null);
  const [error, setError] = useState<string | null>(null);

  const signIn = async (provider: Provider, name: string) => {
    setError(null);
    setPending(provider);
    localStorage.setItem("rememberMe", "true");
    // Leaves the site for the provider; it sends the user back here, logged in
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/` },
    });
    if (error) {
      setPending(null);
      setError(
        /not enabled|unsupported provider/i.test(error.message)
          ? `Signing in with ${name} isn't available yet. Use your email instead.`
          : "Couldn't reach the sign-in service. Please try again."
      );
    }
  };

  return (
    <div className="mt-8">
      {error && (
        <p role="alert" className="mb-4 px-4 py-3 rounded-xl bg-red-50 ring-1 ring-red-200 text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="grid gap-3">
        {providers.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => signIn(p.id, p.name)}
            disabled={pending !== null}
            className="w-full inline-flex items-center justify-center gap-3 px-6 py-2.5 rounded-xl bg-white text-gray-800 font-semibold ring-1 ring-gray-300 hover:bg-gray-50 disabled:opacity-60 disabled:cursor-wait transition"
          >
            {pending === p.id ? (
              <span className="w-[18px] h-[18px] rounded-full border-2 border-gray-300 border-t-gray-700 animate-spin" aria-hidden="true" />
            ) : (
              p.icon
            )}
            Continue with {p.name}
          </button>
        ))}
      </div>
      <div className="mt-6 flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-gray-400">
        <span className="h-px flex-1 bg-gray-200" />
        or with email
        <span className="h-px flex-1 bg-gray-200" />
      </div>
    </div>
  );
};

const highlights = [
  "Track shared expenses in one place",
  "See instantly who owes whom",
  "Charts for every group",
];

/** Brand panel on the left (large screens), the page's content on the right */
const AuthLayout = ({ children }: { children: ReactNode }) => (
  <div className="min-h-screen grid lg:grid-cols-2 bg-gray-50">
    {/* Brand panel */}
    <aside className="palette-light relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-600 to-indigo-700 p-12 text-white">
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
          <img src="/assets/logo/logo-light.svg" alt="ShareSpend" className="h-10 w-auto dark:hidden" />
          <img src="/assets/logo/logo-on-dark.svg" alt="ShareSpend" className="h-10 w-auto hidden dark:block" />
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
