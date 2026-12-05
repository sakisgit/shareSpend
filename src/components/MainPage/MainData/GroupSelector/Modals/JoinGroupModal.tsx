import { useState, type FormEvent } from "react";
import { Button, Modal, inputClass, labelClass } from "../../ui";

interface JoinGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJoin: (code: string) => void;
}

const JoinGroupModal = ({ isOpen, onClose, onJoin }: JoinGroupModalProps) => {
  const [joinCode, setJoinCode] = useState("");

  if (!isOpen) return null;

  const close = () => {
    setJoinCode("");
    onClose();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    // Don't change the case – passwords can contain lower-case letters and symbols
    const code = joinCode.trim();
    if (!code) return;
    onJoin(code);
    close();
  };

  return (
    <Modal title="Join a group" onClose={close}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="join-code" className={labelClass}>
            Group password
          </label>
          <input
            id="join-code"
            type="text"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            placeholder="e.g. ABC-1.23"
            maxLength={20}
            required
            autoFocus
            autoComplete="off"
            className={`${inputClass} text-center text-lg font-mono tracking-wider`}
          />
          <p className="mt-2 text-sm text-gray-500">
            Ask someone in the group – they can find it under <strong>Group settings</strong>.
          </p>
        </div>

        <div className="pt-2 flex justify-end gap-2">
          <Button variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" disabled={!joinCode.trim()}>
            Join group
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default JoinGroupModal;
