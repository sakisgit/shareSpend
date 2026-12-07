import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "../../supabaseClient/supabaseClient";
import AuthLayout, { OAuthButtons, PasswordInput, Spinner, authButtonClass, authInputClass } from "./AuthLayout";

const MIN_PASSWORD = 6; // Supabase's default minimum

const friendlyError = (message: string) => {
  if (/already registered|already exists/i.test(message)) return "There is already an account with this email. Log in instead.";
  if (/password/i.test(message) && /least|short|weak/i.test(message))
    return `Pick a stronger password: at least ${MIN_PASSWORD} characters.`;
  if (/rate limit/i.test(message)) return "Too many sign-ups right now. Please try again in a little while.";
  if (/signups? not allowed|disabled/i.test(message)) return "New sign-ups are closed at the moment. Contact us for an account.";
  if (/invalid.*email|email.*invalid/i.test(message)) return "That email address doesn't look right.";
  if (/fetch|network/i.test(message)) return "Can't reach the server. Check your connection and try again.";
  return message;
};

const MailIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 6-10 7L2 6" />
  </svg>
);

const SignUpPage = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // Set once the account is made and Supabase has sent the confirmation email
  const [sentTo, setSentTo] = useState<string | null>(null);

  // Already signed in? Nothing to sign up for.
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) navigate("/mainpage", { replace: true });
    });
  }, [navigate]);

  const handleSignUp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < MIN_PASSWORD) return setError(`The password needs at least ${MIN_PASSWORD} characters.`);
    if (password !== confirm) return setError("The two passwords don't match.");

    setLoading(true);
    const cleanEmail = email.trim();
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      // The confirmation link brings the user back to this site, logged in
      options: { emailRedirectTo: `${window.location.origin}/` },
    });
    setLoading(false);

    if (error) return setError(friendlyError(error.message));

    // With email confirmation on, Supabase hides existing accounts: no identities means the email is taken
    if (data.user && data.user.identities?.length === 0) {
      return setError("There is already an account with this email. Log in instead.");
    }

    // Email confirmation off: the user is logged in straight away
    if (data.session) {
      localStorage.setItem("rememberMe", "true");
      navigate("/mainpage");
      return;
    }

    setSentTo(cleanEmail);
  };

  if (sentTo) {
    return (
      <AuthLayout>
        <div className="text-center">
          <span className="mx-auto w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <MailIcon />
          </span>
          <h1 className="mt-6 text-3xl font-bold tracking-tight text-gray-900">Check your email</h1>
          <p className="mt-3 text-gray-600">
            We sent a link to <span className="font-semibold text-gray-900 break-all">{sentTo}</span>. Open it to
            confirm your account and you'll be logged in.
          </p>
          <p className="mt-6 text-sm text-gray-500">Nothing there? Look in your spam folder, or wait a minute.</p>
          <Link
            to="/loginpage"
            className="mt-8 inline-flex items-center justify-center px-6 py-3 rounded-xl bg-white text-gray-800 font-semibold ring-1 ring-gray-200 hover:bg-gray-50 transition"
          >
            Go to log in
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <h1 className="text-3xl font-bold tracking-tight text-gray-900">Create your account</h1>
      <p className="mt-2 text-gray-600">Free, no ads. Start splitting expenses in a minute.</p>

      <OAuthButtons />

      <form onSubmit={handleSignUp} className="mt-6 space-y-5">
        {error && (
          <p role="alert" className="px-4 py-3 rounded-xl bg-red-50 ring-1 ring-red-200 text-sm text-red-700">
            {error}
          </p>
        )}

        <div>
          <label htmlFor="signup-email" className="block text-sm font-medium text-gray-700 mb-1.5">
            Email
          </label>
          <input
            id="signup-email"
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
          <label htmlFor="signup-password" className="block text-sm font-medium text-gray-700 mb-1.5">
            Password
          </label>
          <PasswordInput
            id="signup-password"
            value={password}
            onChange={setPassword}
            show={showPassword}
            onToggle={() => setShowPassword((s) => !s)}
            autoComplete="new-password"
            placeholder={`At least ${MIN_PASSWORD} characters`}
            minLength={MIN_PASSWORD}
          />
        </div>

        <div>
          <label htmlFor="signup-confirm" className="block text-sm font-medium text-gray-700 mb-1.5">
            Repeat password
          </label>
          <PasswordInput
            id="signup-confirm"
            value={confirm}
            onChange={setConfirm}
            show={showPassword}
            onToggle={() => setShowPassword((s) => !s)}
            autoComplete="new-password"
            placeholder="Type it again"
            minLength={MIN_PASSWORD}
          />
        </div>

        <button type="submit" disabled={loading} className={authButtonClass}>
          {loading && <Spinner />}
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="mt-8 text-sm text-center text-gray-600">
        Already have an account?{" "}
        <Link to="/loginpage" className="font-semibold text-blue-600 hover:underline whitespace-nowrap">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default SignUpPage;
