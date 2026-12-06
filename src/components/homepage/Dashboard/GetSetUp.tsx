import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useAppContext } from "../../../contexts/AppContext";
import { Card } from "../../MainPage/MainData/ui";

// Remember per account (in this browser) that the user shared the invite or hid the card
const storageKey = (email: string, what: "invited" | "dismissed") => `sharespend:setup:${email}:${what}`;
const readFlag = (key: string) => {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
};
const writeFlag = (key: string) => {
  try {
    localStorage.setItem(key, "1");
  } catch {
    /* storage not available */
  }
};

interface Step {
  title: string;
  text: string;
  done: boolean;
  action: ReactNode;
}

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const actionClass =
  "shrink-0 px-3 py-1.5 rounded-lg text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 transition";

// Onboarding checklist for new users; ticks itself off from the user's real data
const GetSetUp = ({ email }: { email: string }) => {
  const { groupData, groups, selectedGroup, expenses } = useAppContext();
  const invitedKey = storageKey(email, "invited");
  const dismissedKey = storageKey(email, "dismissed");
  const [invited, setInvited] = useState(() => readFlag(invitedKey));
  const [dismissed, setDismissed] = useState(() => readFlag(dismissedKey));
  const [copied, setCopied] = useState(false);

  const hasProfile = !!groupData.userName.trim() && !!groupData.nicknameUser.trim();
  const hasGroup = groups.length > 0;
  const me = (groupData.nicknameUser || groupData.userName).trim();
  // Someone else adding an expense also proves the invite worked
  const friendsJoined = expenses.some((e) => e.userName && e.userName !== me);
  const hasExpense = expenses.length > 0 || groupData.totalPaid > 0;

  const copyInvite = async () => {
    if (!selectedGroup?.groupPassword) return;
    try {
      await navigator.clipboard.writeText(selectedGroup.groupPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard not available: still count it, the password is visible */
    }
    writeFlag(invitedKey);
    setInvited(true);
  };

  const steps: Step[] = [
    {
      title: "Add your name and nickname",
      text: "Your nickname is shown on the expenses you add.",
      done: hasProfile,
      action: (
        <Link to="/mainpage#settings" className={actionClass}>
          Set up
        </Link>
      ),
    },
    {
      title: "Create or join a group",
      text: "One group per trip, flat or night out.",
      done: hasGroup,
      action: (
        <Link to="/mainpage" className={actionClass}>
          Go to groups
        </Link>
      ),
    },
    {
      title: "Invite your friends",
      text: selectedGroup?.groupPassword
        ? `Send them the password of ${selectedGroup.name}: ${selectedGroup.groupPassword}`
        : "Create a group first, then share its password.",
      done: invited || friendsJoined,
      action: (
        <button type="button" onClick={copyInvite} disabled={!selectedGroup?.groupPassword} className={`${actionClass} disabled:opacity-50 disabled:cursor-not-allowed`}>
          {copied ? "Copied ✓" : "Copy password"}
        </button>
      ),
    },
    {
      title: "Add your first expense",
      text: "Log what you paid and ShareSpend splits it.",
      done: hasExpense,
      action: (
        <Link to="/mainpage" className={actionClass}>
          Add expense
        </Link>
      ),
    },
  ];

  const doneCount = steps.filter((s) => s.done).length;
  if (dismissed || doneCount === steps.length) return null;

  const dismiss = () => {
    writeFlag(dismissedKey);
    setDismissed(true);
  };

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Get set up</h2>
          <p className="mt-1 text-sm text-gray-500">
            {doneCount} of {steps.length} done · a few steps and your group is ready to go.
          </p>
        </div>
        <button
          type="button"
          onClick={dismiss}
          className="shrink-0 px-2.5 py-1 rounded-lg text-sm font-medium text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
        >
          Hide
        </button>
      </div>

      <div
        className="mt-4 h-2 rounded-full bg-gray-100 overflow-hidden"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuenow={doneCount}
        aria-label="Setup progress"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500"
          style={{ width: `${(doneCount / steps.length) * 100}%` }}
        />
      </div>

      <ol className="mt-5 grid gap-2 sm:grid-cols-2">
        {steps.map((step, i) => (
          <li
            key={step.title}
            className={`flex items-center gap-3 p-3 rounded-xl ring-1 ${
              step.done ? "bg-gray-50 ring-gray-100" : "bg-white ring-gray-200"
            }`}
          >
            <span
              className={`w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${
                step.done ? "bg-emerald-500 text-white" : "bg-gray-100 text-gray-500"
              }`}
            >
              {step.done ? <CheckIcon /> : i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-semibold ${step.done ? "text-gray-400 line-through" : "text-gray-900"}`}>
                {step.title}
              </p>
              {!step.done && <p className="text-xs text-gray-500 break-words">{step.text}</p>}
            </div>
            {!step.done && step.action}
          </li>
        ))}
      </ol>
    </Card>
  );
};

export default GetSetUp;
