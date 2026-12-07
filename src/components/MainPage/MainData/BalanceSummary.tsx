import { useAppContext } from "../../../contexts/AppContext";
import { Button, formatEuro } from "./ui";

const Tile = ({ label, value, hint, className = "" }: { label: string; value: string; hint: string; className?: string }) => (
  <div className={`p-3.5 sm:p-5 rounded-2xl bg-white ring-1 ring-gray-200 shadow-sm min-w-0 ${className}`}>
    <p className="text-xs sm:text-sm font-medium text-gray-500">{label}</p>
    <p className="mt-1 text-lg sm:text-2xl font-bold tracking-tight text-gray-900 tabular-nums whitespace-nowrap">{value}</p>
    <p className="mt-1 hidden sm:block text-xs text-gray-500">{hint}</p>
  </div>
);

const BalanceSummary = () => {
  const { groupData, balance, userBalance, settleBalance, selectedGroup } = useAppContext();

  const owes = userBalance < -0.005;
  const owed = userBalance > 0.005;

  const handleSettle = async () => {
    if (window.confirm("Settle up? This clears all expenses of the group and adds them to “Total paid”.")) {
      await settleBalance();
    }
  };

  return (
    <div className="grid gap-3 sm:gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
      <Tile
        label="Group total"
        className="col-span-2 sm:col-span-1"
        value={formatEuro(groupData.totalGroupExpenses)}
        hint={selectedGroup ? `All expenses in ${selectedGroup.name}` : "No group selected"}
      />
      <Tile
        label="Fair share"
        value={formatEuro(balance)}
        hint={`Group total ÷ ${groupData.activeUsers} members`}
      />
      <Tile
        label="You paid"
        value={formatEuro(groupData.userExpenses)}
        hint={`Expenses added by ${groupData.nicknameUser || groupData.userName || "you"}`}
      />

      {/* Balance */}
      <div
        className={`col-span-2 sm:col-span-3 lg:col-span-1 order-first lg:order-none p-5 rounded-2xl ring-1 shadow-sm flex flex-col ${
          owes ? "bg-red-50 ring-red-200" : owed ? "bg-emerald-50 ring-emerald-200" : "bg-white ring-gray-200"
        }`}
      >
        <p className={`text-sm font-semibold ${owes ? "text-red-700" : owed ? "text-emerald-700" : "text-gray-500"}`}>
          {owes ? "▼ You owe" : owed ? "▲ You are owed" : "● All square"}
        </p>
        <p
          className={`mt-1 text-2xl font-bold tracking-tight tabular-nums whitespace-nowrap ${
            owes ? "text-red-800" : owed ? "text-emerald-800" : "text-gray-900"
          }`}
        >
          {formatEuro(Math.abs(userBalance))}
        </p>
        <div className="mt-auto pt-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-gray-500">
            {owes ? "Pay this to the group" : owed ? "Others owe you this" : "Nothing to settle"}
          </p>
          {(owes || owed) && (
            <Button small variant={owes ? "dangerSolid" : "success"} onClick={handleSettle}>
              {owes ? "I paid" : "I got paid"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BalanceSummary;
