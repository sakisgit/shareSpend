import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "../../supabaseClient/supabaseClient";
import AuthLayout, { OAuthButtons, PasswordInput, Spinner, authButtonClass, authInputClass } from "./AuthLayout";

// Turn Supabase's technical messages into something friendlier
const friendlyError = (message: string) => {
  if (/invalid login credentials/i.test(message)) return "Wrong email or password. Please try again.";
  if (/email not confirmed/i.test(message)) return "Please confirm your email first: open the link we sent you.";
  if (/fetch|network/i.test(message)) return "Can't reach the server. Check your connection and try again.";
  return message;
};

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
    <AuthLayout>
      <h1 className="text-3xl font-bold tracking-tight text-gray-900">Welcome back</h1>
      <p className="mt-2 text-gray-600">Log in to see your groups and expenses.</p>

      <OAuthButtons />

      <form onSubmit={handleLogin} className="mt-6 space-y-5">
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
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={authInputClass}
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
            Password
          </label>
          <PasswordInput
            id="password"
            value={password}
            onChange={setPassword}
            show={showPassword}
            onToggle={() => setShowPassword((s) => !s)}
            autoComplete="current-password"
            placeholder="Your password"
          />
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

        <button type="submit" disabled={loading} className={authButtonClass}>
          {loading && <Spinner />}
          {loading ? "Logging in…" : "Log in"}
        </button>
      </form>

      <p className="mt-8 text-sm text-center text-gray-600">
        New to ShareSpend?{" "}
        <Link to="/signup" className="font-semibold text-blue-600 hover:underline whitespace-nowrap">
          Create an account
        </Link>
      </p>
      <p className="mt-2 text-sm text-center text-gray-500">
        Forgot your password?{" "}
        <Link to="/contact" className="font-medium text-blue-600 hover:underline whitespace-nowrap">
          Contact us
        </Link>
      </p>
    </AuthLayout>
  );
};

export default LogInPage;
