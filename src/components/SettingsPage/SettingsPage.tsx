import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import Header from "../homepage/Header/Header";
import Footer from "../homepage/Footer/Footer";
import { Button, Card, Skeleton, inputClass, labelClass } from "../MainPage/MainData/ui";
import { useAppContext } from "../../contexts/AppContext";
import { findNameClash } from "../../services/supabaseService";
import { supabase } from "../../supabaseClient/supabaseClient";
import { toast } from "../../toast/toast";
import useSession from "../../hooks/useSession";
import { useTheme, type ThemeChoice } from "../../theme/theme";
import { LogOutIcon } from "../NavBar/icons";

const MIN_PASSWORD = 6;

const Section = ({ title, text, children }: { title: string; text: string; children: ReactNode }) => (
  <Card className="p-6">
    <h2 className="text-lg font-bold text-gray-900">{title}</h2>
    <p className="mt-1 text-sm text-gray-500">{text}</p>
    <div className="mt-5">{children}</div>
  </Card>
);

const Icon = ({ children }: { children: ReactNode }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

const themeOptions: { value: ThemeChoice; label: string; icon: ReactNode }[] = [
  {
    value: "light",
    label: "Light",
    icon: (
      <Icon>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </Icon>
    ),
  },
  {
    value: "dark",
    label: "Dark",
    icon: (
      <Icon>
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </Icon>
    ),
  },
  {
    value: "system",
    label: "System",
    icon: (
      <Icon>
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </Icon>
    ),
  },
];

const Appearance = () => {
  const [theme, setTheme] = useTheme();
  return (
    <Section title="Appearance" text="System follows your device's light or dark setting.">
      <div role="radiogroup" aria-label="Theme" className="grid grid-cols-3 gap-2 sm:gap-3 max-w-md">
        {themeOptions.map((o) => {
          const active = theme === o.value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setTheme(o.value)}
              className={`flex flex-col items-center gap-2 py-3 rounded-xl text-sm font-semibold transition ${
                active
                  ? "bg-blue-50 text-blue-700 ring-2 ring-blue-500"
                  : "bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
              }`}
            >
              {o.icon}
              {o.label}
            </button>
          );
        })}
      </div>
    </Section>
  );
};

const Profile = () => {
  const { groupData, groups, updateGroupData, saveGroupDataImmediately, isDataLoading } = useAppContext();
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Fill the form once the profile has loaded
  useEffect(() => {
    if (isDataLoading) return;
    setName(groupData.userName);
    setNickname(groupData.nicknameUser);
  }, [isDataLoading, groupData.userName, groupData.nicknameUser]);

  const changed = name !== groupData.userName || nickname !== groupData.nicknameUser;

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) return setError("Please enter your name.");
    if (name.length > 28) return setError("Your name can be up to 28 characters.");
    if (nickname.length > 12) return setError("The nickname can be up to 12 characters.");

    setSaving(true);
    try {
      // The name shown on expenses must be unique in every group the user is in
      const newName = (nickname || name).trim();
      const oldName = (groupData.nicknameUser || groupData.userName).trim();
      if (newName.toLowerCase() !== oldName.toLowerCase()) {
        const clashId = await findNameClash(newName, groups.map((g) => g.id));
        if (clashId) {
          const where = groups.find((g) => g.id === clashId)?.name ?? "one of your groups";
          return setError(`Someone in ${where} is already called "${newName}". Pick another nickname.`);
        }
      }

      const profile = { userName: name.trim(), nicknameUser: nickname.trim() };
      updateGroupData(profile);
      // Pass the current group fields too, so saving the profile never renames the group
      await saveGroupDataImmediately({ ...groupData, ...profile });
      toast.success("Profile saved");
    } catch (err) {
      console.error("Error saving profile:", err);
      setError("Couldn't save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (isDataLoading) {
    return (
      <Section title="Profile" text="How you appear to the people in your groups.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      </Section>
    );
  }

  return (
    <Section title="Profile" text="How you appear to the people in your groups.">
      <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="settings-name" className={labelClass}>
            Your name
          </label>
          <input
            id="settings-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
            maxLength={28}
            autoComplete="name"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="settings-nick" className={labelClass}>
            Nickname <span className="font-normal text-gray-400">(shown on your expenses)</span>
          </label>
          <input
            id="settings-nick"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="Iron Man"
            maxLength={12}
            className={inputClass}
          />
        </div>

        {error && (
          <p role="alert" className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-red-50 ring-1 ring-red-200 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="sm:col-span-2 flex justify-end">
          <Button type="submit" disabled={saving || !changed}>
            {saving ? "Saving…" : "Save profile"}
          </Button>
        </div>
      </form>
    </Section>
  );
};

const providerNames: Record<string, string> = { google: "Google", apple: "Apple", github: "GitHub" };

const Account = () => {
  const session = useSession();
  const user = session?.user;
  const provider = user?.app_metadata?.provider ?? "email";
  const usesEmail = provider === "email";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handlePassword = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < MIN_PASSWORD) return setError(`The password needs at least ${MIN_PASSWORD} characters.`);
    if (password !== confirm) return setError("The two passwords don't match.");

    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);

    if (error) {
      return setError(
        /different from the old/i.test(error.message)
          ? "That's your current password. Pick a new one."
          : /reauth|recent/i.test(error.message)
          ? "For your security, log out and back in, then try again."
          : "Couldn't change the password. Please try again."
      );
    }
    setPassword("");
    setConfirm("");
    toast.success(usesEmail ? "Password changed" : "Password set", "Use it next time you log in with your email.");
  };

  return (
    <Section title="Account" text="Your login details.">
      <dl className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <dt className="text-xs font-medium uppercase tracking-wider text-gray-500">Email</dt>
          <dd className="mt-1 font-medium text-gray-900 break-all">{user?.email ?? <Skeleton className="h-5 w-48" />}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wider text-gray-500">Signed in with</dt>
          <dd className="mt-1 font-medium text-gray-900">{usesEmail ? "Email and password" : providerNames[provider] ?? provider}</dd>
        </div>
      </dl>

      <form onSubmit={handlePassword} className="mt-6 pt-5 border-t border-gray-100 grid gap-4 sm:grid-cols-2">
        <p className="sm:col-span-2 text-sm font-semibold text-gray-900">
          {usesEmail ? "Change password" : "Set a password"}
          {!usesEmail && (
            <span className="block mt-0.5 font-normal text-gray-500">
              Optional: lets you also log in with your email.
            </span>
          )}
        </p>
        <div>
          <label htmlFor="settings-password" className={labelClass}>
            New password
          </label>
          <input
            id="settings-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={`At least ${MIN_PASSWORD} characters`}
            autoComplete="new-password"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="settings-confirm" className={labelClass}>
            Repeat new password
          </label>
          <input
            id="settings-confirm"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Type it again"
            autoComplete="new-password"
            className={inputClass}
          />
        </div>

        {error && (
          <p role="alert" className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-red-50 ring-1 ring-red-200 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/logoutpage"
            className="inline-flex items-center gap-1.5 px-3 py-2 -ml-3 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50"
          >
            <LogOutIcon size={16} />
            Log out
          </Link>
          <Button type="submit" disabled={saving || !password}>
            {saving ? "Saving…" : usesEmail ? "Change password" : "Set password"}
          </Button>
        </div>
      </form>
    </Section>
  );
};

const SettingsPage = () => (
  <div className="min-h-screen flex flex-col bg-gray-50">
    <Header />
    <main className="flex-1">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">Settings</h1>
          <p className="mt-1 text-gray-500">
            Group name, members and password are in{" "}
            <Link to="/mainpage#settings" className="font-medium text-blue-600 hover:underline">
              Group settings
            </Link>
            .
          </p>
        </div>
        <Appearance />
        <Profile />
        <Account />
      </div>
    </main>
    <Footer />
  </div>
);

export default SettingsPage;
