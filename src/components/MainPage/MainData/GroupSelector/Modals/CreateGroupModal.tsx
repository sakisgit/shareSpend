import { useState, type FormEvent } from "react";
import { Button, Modal, inputClass, labelClass } from "../../ui";

interface CreateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (groupName: string, activeUsers: number) => void;
  currentGroupsCount?: number;
  maxGroups?: number;
}

const CreateGroupModal = ({ isOpen, onClose, onCreate, currentGroupsCount = 0, maxGroups = 5 }: CreateGroupModalProps) => {
  const [groupName, setGroupName] = useState("");
  const [members, setMembers] = useState(2);

  if (!isOpen) return null;

  const limitReached = currentGroupsCount >= maxGroups;

  const close = () => {
    setGroupName("");
    setMembers(2);
    onClose();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const name = groupName.trim();
    if (!name || limitReached || members < 2 || members > 10) return;
    onCreate(name, members);
    close();
  };

  return (
    <Modal title="Create a new group" onClose={close}>
      {limitReached ? (
        <p className="mb-4 px-4 py-3 rounded-xl bg-red-50 ring-1 ring-red-200 text-sm text-red-700">
          You have reached the maximum of {maxGroups} groups. Leave a group to create a new one.
        </p>
      ) : (
        currentGroupsCount >= maxGroups - 1 && (
          <p className="mb-4 px-4 py-3 rounded-xl bg-yellow-50 ring-1 ring-yellow-200 text-sm text-yellow-800">
            You have {currentGroupsCount} groups. The limit is {maxGroups}.
          </p>
        )
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="new-group-name" className={labelClass}>
            Group name
          </label>
          <input
            id="new-group-name"
            type="text"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="e.g. Summer trip"
            maxLength={18}
            required
            autoFocus
            className={inputClass}
          />
        </div>

        <div>
          <span className={labelClass}>Number of members</span>
          <div className="flex items-center gap-3">
            <Button variant="secondary" onClick={() => setMembers((m) => Math.max(2, m - 1))} disabled={members <= 2} title="Fewer members">
              −
            </Button>
            <span className="w-12 text-center text-xl font-bold tabular-nums text-gray-900">{members}</span>
            <Button variant="secondary" onClick={() => setMembers((m) => Math.min(10, m + 1))} disabled={members >= 10} title="More members">
              +
            </Button>
            <span className="text-sm text-gray-500">2 – 10 people</span>
          </div>
        </div>

        <div className="pt-2 flex justify-end gap-2">
          <Button variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" disabled={!groupName.trim() || limitReached}>
            Create group
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateGroupModal;
