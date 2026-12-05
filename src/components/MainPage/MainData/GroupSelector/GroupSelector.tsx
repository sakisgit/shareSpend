import { useState, useEffect } from "react";
import { useAppContext } from "../../../../contexts/AppContext";
import CreateGroupModal from "./Modals/CreateGroupModal";
import JoinGroupModal from "./Modals/JoinGroupModal";
import LeaveGroupModal from "./Modals/LeaveGroupModal";
import { Group } from "../../../../types/types";
import { Button } from "../ui";

const MAX_GROUPS = 5;

const GroupSelector = () => {
  const { groups, selectedGroup, createNewGroup, selectGroup, loadGroups, joinGroup, leaveGroup } = useAppContext();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);

  // Load the user's groups once
  useEffect(() => {
    loadGroups();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreateGroup = async (groupName: string, members: number) => {
    await createNewGroup(groupName, members);
  };

  const handleJoinGroup = async (code: string) => {
    await joinGroup(code);
  };

  const handleLeaveGroup = async () => {
    if (selectedGroup) await leaveGroup(selectedGroup.id);
  };

  return (
    <div>
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">My group</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
            {selectedGroup ? selectedGroup.name : "Your groups"}
          </h1>
          {selectedGroup && (
            <p className="mt-1 text-sm text-gray-500">
              {selectedGroup.members} members
              {selectedGroup.groupNumber ? ` · #${selectedGroup.groupNumber}` : ""}
            </p>
          )}
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setShowJoinModal(true)}>
            Join group
          </Button>
          <Button onClick={() => setShowCreateModal(true)}>
            <span aria-hidden="true">+</span> New group
          </Button>
        </div>
      </div>

      {/* Groups */}
      {groups.length === 0 ? (
        <div className="mt-6 rounded-2xl border-2 border-dashed border-gray-300 bg-white px-6 py-12 text-center">
          <img src="/assets/unDrawImages/undraw_selecting-team_zehd.png" alt="" className="mx-auto h-32 object-contain" />
          <h2 className="mt-4 text-lg font-semibold text-gray-900">No groups yet</h2>
          <p className="mt-1 text-gray-600">Create a group for your trip or flat, or join one with its password.</p>
          <div className="mt-6 flex justify-center gap-2">
            <Button variant="secondary" onClick={() => setShowJoinModal(true)}>
              Join group
            </Button>
            <Button onClick={() => setShowCreateModal(true)}>+ New group</Button>
          </div>
        </div>
      ) : (
        <div className="mt-6 flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {groups.map((group: Group) => {
            const active = selectedGroup?.id === group.id;
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => !active && selectGroup(group.id)}
                aria-pressed={active}
                className={`shrink-0 flex items-center gap-2.5 pl-3 pr-4 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                    : "bg-white text-gray-700 ring-1 ring-gray-200 hover:ring-blue-300 hover:text-gray-900"
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                    active ? "bg-white/20 text-white" : "bg-blue-50 text-blue-700"
                  }`}
                >
                  {group.name.charAt(0).toUpperCase()}
                </span>
                {group.name}
                <span className={active ? "text-blue-100" : "text-gray-400"}>· {group.members}</span>
              </button>
            );
          })}

          {selectedGroup && (
            <button
              type="button"
              onClick={() => setShowLeaveModal(true)}
              className="shrink-0 ml-auto px-3 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:text-red-600 hover:bg-red-50 transition"
            >
              Leave group
            </button>
          )}
        </div>
      )}

      {/* Modals */}
      <CreateGroupModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={handleCreateGroup}
        currentGroupsCount={groups.length}
        maxGroups={MAX_GROUPS}
      />
      <JoinGroupModal isOpen={showJoinModal} onClose={() => setShowJoinModal(false)} onJoin={handleJoinGroup} />
      <LeaveGroupModal
        isOpen={showLeaveModal}
        onClose={() => setShowLeaveModal(false)}
        onLeave={handleLeaveGroup}
        groupName={selectedGroup?.name || ""}
      />
    </div>
  );
};

export default GroupSelector;
