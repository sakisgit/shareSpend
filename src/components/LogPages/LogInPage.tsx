import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "../../supabaseClient/supabaseClient";

const inputClass =
  "w-full px-4 py-2.5 rounded-xl bg-white ring-1 ring-gray-300 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition";

// Turn Supabase's technical messages into something friendlier
const friendlyError = (message: string) => {
  if (/invalid login credentials/i.test(message)) return "Wrong email or password. Please try again.";
  if (/email not confirmed/i.test(message)) return "Please confirm your email address first.";
  if (/fetch|network/i.test(message)) return "Can't reach the server. Check your connection and try again.";
  return message;
};

const highlights = [
  "Track shared expenses in one place",
  "See instantly who owes whom",
  "Charts for every group",
];

const EyeIcon = ({ open }: { open: boolean }) => (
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

const LogInPage = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Already signed in? Skip the form.
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) navigate("/mainpage", { replace: true });
    });
  }, [navigate]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });

    if (error) {
      setError(friendlyError(error.message));
      setLoading(false);
      return;
    }

    localStorage.setItem("rememberMe", rememberMe ? "true" : "false");
    navigate("/mainpage");
  };

  return (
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

      {/* Form */}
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
          <div className="w-full max-w-sm">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Welcome back</h1>
            <p className="mt-2 text-gray-600">Log in to see your groups and expenses.</p>

            <form onSubmit={handleLogin} className="mt-8 space-y-5">
              {error && (
                <p role="alert" className="px-4 py-3 rounded-xl bg-red-50 ring-1 ring-red-200 text-sm text-red-700">
                  {error}
                </p>
              )}

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  autoFocus
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Your password"
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 px-3.5 flex items-center text-gray-400 hover:text-gray-700"
                  >
                    <EyeIcon open={!showPassword} />
                  </button>
                </div>
              </div>

              <label htmlFor="rememberMe" className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer select-none">
                <input
                  id="rememberMe"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 accent-blue-600"
                />
                Remember me
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold shadow-lg shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-wait transition"
              >
                {loading && (
                  <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" aria-hidden="true" />
                )}
                {loading ? "Logging in…" : "Log in"}
              </button>
            </form>

            <p className="mt-8 text-sm text-center text-gray-600">
              Don't have an account or forgot your password?{" "}
              <Link to="/contact" className="font-semibold text-blue-600 hover:underline whitespace-nowrap">
                Contact us
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LogInPage;
