import { useState } from "react";
import type { Group } from "../../../types/types";
import { toast } from "../../../toast/toast";
import { inviteMessage, markInvited } from "./invite";

const ShareIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
  </svg>
);

// Group password with copy and share buttons, shown in the current group card
const InviteFriends = ({ group, email }: { group: Group; email: string }) => {
  const [copied, setCopied] = useState(false);

  if (!group.groupPassword) return null;

  const copyPassword = async () => {
    try {
      await navigator.clipboard.writeText(group.groupPassword!);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      markInvited(email);
    } catch {
      toast.error("Couldn't copy the password", "Select it and copy it by hand.");
    }
  };

  // Native share sheet on phones; elsewhere copy the full invite text
  const shareInvite = async () => {
    const text = inviteMessage(group);
    if (navigator.share) {
      try {
        await navigator.share({ title: `Join ${group.name} on ShareSpend`, text });
        markInvited(email);
      } catch {
        /* share sheet closed */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      markInvited(email);
      toast.success("Invite copied", "Paste it in a message to your friends.");
    } catch {
      toast.error("Couldn't copy the invite", "Share the password instead.");
    }
  };

  return (
    <div className="mt-5 p-3 sm:p-4 rounded-xl bg-blue-50/60 ring-1 ring-blue-100 flex flex-col sm:flex-row sm:items-center gap-3">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900">Invite friends</p>
        <p className="text-xs text-gray-600">They log in, tap Join group and enter this password.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <code className="px-2.5 py-1.5 rounded-lg bg-white ring-1 ring-blue-100 font-mono font-semibold text-gray-900 select-all">
          {group.groupPassword}
        </code>
        <button
          type="button"
          onClick={copyPassword}
          className="px-3 py-1.5 rounded-lg text-sm font-semibold text-blue-700 hover:bg-blue-100 transition"
        >
          {copied ? "Copied ✓" : "Copy"}
        </button>
        <button
          type="button"
          onClick={shareInvite}
          className="ml-auto sm:ml-0 flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition"
        >
          <ShareIcon />
          Share invite
        </button>
      </div>
    </div>
  );
};

export default InviteFriends;
