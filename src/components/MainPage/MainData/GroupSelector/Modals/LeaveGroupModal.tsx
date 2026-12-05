import { Button, Modal } from "../../ui";

interface LeaveGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLeave: () => void;
  groupName: string;
}

const LeaveGroupModal = ({ isOpen, groupName, onLeave, onClose }: LeaveGroupModalProps) => {
  if (!isOpen) return null;

  return (
    <Modal title="Leave group?" onClose={onClose}>
      <p className="text-gray-700">
        Are you sure you want to leave <strong className="text-gray-900">“{groupName}”</strong>?
      </p>
      <p className="mt-2 text-sm text-gray-500">
        You will lose access to the group's expenses and your own expenses in it will be deleted. This can't be undone.
      </p>

      <div className="mt-6 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="dangerSolid"
          onClick={() => {
            onLeave();
            onClose();
          }}
        >
          Leave group
        </Button>
      </div>
    </Modal>
  );
};

export default LeaveGroupModal;
