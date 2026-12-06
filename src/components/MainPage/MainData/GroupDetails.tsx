import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { useAppContext } from "../../../contexts/AppContext";
import type { GroupData } from "../../../types/types";
import { Button, Card, formatEuro, inputClass, labelClass } from "./ui";

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <dt className="text-xs font-medium uppercase tracking-wider text-gray-500">{label}</dt>
    <dd className="mt-1 text-gray-900 font-medium break-words">{children}</dd>
  </div>
);

const GroupDetails = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const [snapshot, setSnapshot] = useState<GroupData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const { groupData, selectedGroup, updateGroupData, saveGroupDataImmediately, resetAll, groups } = useAppContext();

  const hasValidGroup =
    selectedGroup !== null && groupData.groupName !== "" && groups.some((g) => g.id === selectedGroup.id);

  const startEditing = () => {
    setSnapshot({ ...groupData });
    setError(null);
    setIsEditMode(true);
    setIsOpen(true);
  };

  // Edits go straight into the shared state, so cancelling restores the snapshot
  const handleCancel = () => {
    if (snapshot) updateGroupData(snapshot);
    setError(null);
    setIsEditMode(false);
  };

  const handleSave = async () => {
    setError(null);
    const activeUsers = Number(groupData.activeUsers);

    if (!groupData.userName?.trim()) return setError("Please enter your name.");
    if (groupData.userName.length > 28) return setError("Your name can be up to 28 characters.");
    if (groupData.nicknameUser.length > 12) return setError("The nickname can be up to 12 characters.");
    if (groupData.groupName.length > 18) return setError("The group name can be up to 18 characters.");
    if (isNaN(activeUsers) || activeUsers < 2 || activeUsers > 10)
      return setError("The number of members must be between 2 and 10.");

    // Only send fields that have a value, so empty ones keep what is stored
    const dataToSave: Partial<GroupData> = {
      ...(groupData.userName.trim() && { userName: groupData.userName }),
      ...(groupData.nicknameUser.trim() && { nicknameUser: groupData.nicknameUser }),
      ...(groupData.groupName.trim() && { groupName: groupData.groupName }),
      activeUsers: activeUsers || 10,
      totalGroupExpenses: groupData.totalGroupExpenses ?? 0,
      totalPaid: groupData.totalPaid ?? 0,
      userExpenses: groupData.userExpenses ?? 0,
    };

    setSaving(true);
    try {
      updateGroupData({ ...groupData, ...dataToSave });
      await new Promise((resolve) => setTimeout(resolve, 100));
      await saveGroupDataImmediately(dataToSave);
      setIsEditMode(false);
    } catch (err) {
      console.error("Error saving data:", err);
      setError("Couldn't save your changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field: keyof GroupData, value: string) => {
    if (field === "activeUsers") {
      updateGroupData({ activeUsers: parseInt(value) || 2 });
    } else {
      updateGroupData({ [field]: value });
    }
  };

  const handleResetAll = async () => {
    if (window.confirm("Reset all your data? This clears your profile, the group info and all expenses.")) {
      await resetAll();
      setIsEditMode(false);
    }
  };

  const copyPassword = async () => {
    if (!selectedGroup?.groupPassword) return;
    try {
      await navigator.clipboard.writeText(selectedGroup.groupPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard not available */
    }
  };

  // Opened from the account menu ("Settings"): make sure the section is expanded
  useEffect(() => {
    if (location.hash === "#settings") setIsOpen(true);
  }, [location.hash, location.key]);

  return (
    <Card id="settings" className="scroll-mt-24">
      <div className="px-6 py-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setIsOpen((o) => !o)}
          aria-expanded={isOpen}
          className="flex items-center gap-2 text-lg font-bold text-gray-900"
        >
          <span className={`text-gray-400 text-sm transition-transform ${isOpen ? "rotate-90" : ""}`} aria-hidden="true">
            ▶
          </span>
          Group settings
        </button>
        {!isEditMode && (
          <Button small variant="secondary" onClick={startEditing}>
            Edit
          </Button>
        )}
      </div>

      {isOpen && (
        <div className="px-6 pb-6 border-t border-gray-100">
          {isEditMode ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSave();
              }}
              className="pt-5 grid gap-4 sm:grid-cols-2"
            >
              <div>
                <label htmlFor="gd-name" className={labelClass}>
                  Your name
                </label>
                <input
                  id="gd-name"
                  value={groupData.userName}
                  onChange={(e) => handleInputChange("userName", e.target.value)}
                  placeholder="John Doe"
                  maxLength={28}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="gd-nick" className={labelClass}>
                  Nickname <span className="font-normal text-gray-400">(shown on your expenses)</span>
                </label>
                <input
                  id="gd-nick"
                  value={groupData.nicknameUser}
                  onChange={(e) => handleInputChange("nicknameUser", e.target.value)}
                  placeholder="Iron Man"
                  maxLength={12}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="gd-group" className={labelClass}>
                  Group name
                </label>
                <input
                  id="gd-group"
                  value={groupData.groupName}
                  onChange={(e) => handleInputChange("groupName", e.target.value)}
                  placeholder="Team Alpha"
                  maxLength={18}
                  disabled={!hasValidGroup}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="gd-members" className={labelClass}>
                  Members
                </label>
                <input
                  id="gd-members"
                  type="number"
                  min={2}
                  max={10}
                  value={groupData.activeUsers}
                  onChange={(e) => handleInputChange("activeUsers", e.target.value)}
                  disabled={!hasValidGroup}
                  className={inputClass}
                />
              </div>

              {error && (
                <p role="alert" className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-red-50 ring-1 ring-red-200 text-sm text-red-700">
                  {error}
                </p>
              )}

              <div className="sm:col-span-2 flex justify-end gap-2">
                <Button variant="ghost" onClick={handleCancel}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving…" : "Save changes"}
                </Button>
              </div>
            </form>
          ) : (
            <>
              <dl className="pt-5 grid gap-x-8 gap-y-5 grid-cols-2 lg:grid-cols-4">
                <Field label="Your name">{groupData.userName || <span className="text-gray-400">Not set</span>}</Field>
                <Field label="Nickname">{groupData.nicknameUser || <span className="text-gray-400">Not set</span>}</Field>
                <Field label="Group">{groupData.groupName || <span className="text-gray-400">No group selected</span>}</Field>
                <Field label="Members">{groupData.activeUsers}</Field>
                <Field label="Total paid">{formatEuro(groupData.totalPaid)}</Field>
                <div className="col-span-2 lg:col-span-3">
                  <dt className="text-xs font-medium uppercase tracking-wider text-gray-500">Group password</dt>
                  <dd className="mt-1 flex items-center gap-2">
                    {selectedGroup?.groupPassword ? (
                      <>
                        <code className="px-2.5 py-1 rounded-lg bg-gray-100 font-mono text-gray-900">
                          {selectedGroup.groupPassword}
                        </code>
                        <button
                          type="button"
                          onClick={copyPassword}
                          className="px-2.5 py-1 rounded-lg text-sm font-medium text-blue-600 hover:bg-blue-50"
                        >
                          {copied ? "Copied ✓" : "Copy"}
                        </button>
                        <span className="hidden sm:inline text-xs text-gray-500">Share it so friends can join.</span>
                      </>
                    ) : (
                      <span className="text-gray-400 font-medium">—</span>
                    )}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-gray-500">Reset clears your profile, the group info and all expenses.</p>
                <Button small variant="danger" onClick={handleResetAll}>
                  Reset all data
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </Card>
  );
};

export default GroupDetails;
