import { Link, useNavigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useAppContext } from "../../../contexts/AppContext";
import { Card, CategoryBadge, Skeleton, formatEuro, parseAmount, relativeDate } from "../../MainPage/MainData/ui";
import { SettingsIcon, UsersIcon } from "../../NavBar/icons";
import GetSetUp from "./GetSetUp";
import InviteFriends from "./InviteFriends";
import useGroupBalances, { type GroupBalance } from "./useGroupBalances";
import QuickAddExpense, { QUICK_ADD_INPUT_ID } from "./QuickAddExpense";

// Home page for logged-in users: a quick overview instead of the marketing page
const Dashboard = ({ email }: { email: string }) => {
  const { groups, selectedGroup, selectGroup, groupData, userBalance, expenses, isDataLoading } = useAppContext();
  const navigate = useNavigate();
  const balances = useGroupBalances();

  const name = groupData.nicknameUser || groupData.userName || email.split("@")[0];
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  const owes = userBalance < -0.005;
  const owed = userBalance > 0.005;

  const recent = [...expenses]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  // With a group selected, "Add an expense" jumps to the quick-add form instead of leaving the page
  const focusQuickAdd = () => {
    const input = document.getElementById(QUICK_ADD_INPUT_ID);
    input?.scrollIntoView({ behavior: "smooth", block: "center" });
    input?.focus({ preventScroll: true });
  };

  const openGroup = (id: string) => {
    selectGroup(id);
    navigate("/mainpage");
  };

  if (isDataLoading) return <DashboardSkeleton />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      {/* Greeting */}
      <div>
        <p className="text-sm font-medium text-gray-500">{today}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">Welcome back, {name} 👋</h1>
        <p className="mt-1 text-gray-600">Here's what's happening with your groups.</p>
      </div>

      <GetSetUp email={email} />

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
        {/* Current group */}
        <Card className="lg:col-span-2 p-6 flex flex-col">
          {selectedGroup ? (
            <>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wider text-gray-500">Current group</p>
                  <h2 className="mt-1 text-xl sm:text-2xl font-bold text-gray-900 break-words">{selectedGroup.name}</h2>
                  <p className="text-sm text-gray-500">{groupData.activeUsers} members</p>
                </div>
                <Link
                  to="/mainpage"
                  className="shrink-0 whitespace-nowrap px-4 py-2 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
                >
                  Open group →
                </Link>
              </div>

              {/* Phone: the balance gets a full row, the two totals share the next one */}
              <div className="mt-6 grid gap-3 grid-cols-2 sm:grid-cols-3">
                <div
                  className={`col-span-2 sm:col-span-1 p-4 rounded-xl ring-1 ${
                    owes ? "bg-red-50 ring-red-200" : owed ? "bg-emerald-50 ring-emerald-200" : "bg-gray-50 ring-gray-200"
                  }`}
                >
                  <p className={`text-sm font-semibold ${owes ? "text-red-700" : owed ? "text-emerald-700" : "text-gray-500"}`}>
                    {owes ? "You owe" : owed ? "You are owed" : "All square"}
                  </p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-gray-900">{formatEuro(Math.abs(userBalance))}</p>
                </div>
                <div className="p-3 sm:p-4 rounded-xl bg-gray-50 ring-1 ring-gray-200">
                  <p className="text-xs sm:text-sm font-medium text-gray-500">Group total</p>
                  <p className="mt-1 text-lg sm:text-2xl font-bold tabular-nums text-gray-900">{formatEuro(groupData.totalGroupExpenses)}</p>
                </div>
                <div className="p-3 sm:p-4 rounded-xl bg-gray-50 ring-1 ring-gray-200">
                  <p className="text-xs sm:text-sm font-medium text-gray-500">You paid</p>
                  <p className="mt-1 text-lg sm:text-2xl font-bold tabular-nums text-gray-900">{formatEuro(groupData.userExpenses)}</p>
                </div>
              </div>

              <InviteFriends group={selectedGroup} email={email} />

              <QuickAddExpense />
            </>
          ) : (
            <div className="flex-1 flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
              <img src="/assets/unDrawImages/undraw_selecting-team_zehd.png" alt="" className="h-32 object-contain" />
              <div>
                <h2 className="text-xl font-bold text-gray-900">You're not in a group yet</h2>
                <p className="mt-1 text-gray-600">Create a group for your trip or flat, or join one with its password.</p>
                <Link
                  to="/mainpage"
                  className="mt-4 inline-block px-4 py-2 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
                >
                  Create or join a group
                </Link>
              </div>
            </div>
          )}
        </Card>

        {/* Quick actions */}
        <Card className="p-6">
          <h2 className="text-lg font-bold text-gray-900">Quick actions</h2>
          <div className="mt-4 grid grid-cols-4 gap-2 lg:grid-cols-1">
            <QuickAction
              to="/mainpage"
              onClick={selectedGroup ? focusQuickAdd : undefined}
              icon={<span className="text-lg font-bold">+</span>}
              title="Add an expense"
              text="Log what you paid"
            />
            <QuickAction to="/stats" icon={<ChartIcon />} title="View stats" text="Where the money goes" />
            <QuickAction to="/mainpage#settings" icon={<SettingsIcon size={18} />} title="Settings" text="Profile & group info" />
            <QuickAction to="/help" icon={<span className="text-base font-bold">?</span>} title="Help" text="Guides & FAQ" />
          </div>
        </Card>
      </div>

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
        {/* Groups */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Your groups</h2>
            <span className="text-sm text-gray-500">{groups.length} / 5</span>
          </div>
          {groups.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="p-3 rounded-xl bg-red-50 ring-1 ring-red-100">
                <p className="text-xs font-medium text-red-700">You owe</p>
                {balances.loading ? (
                  <Skeleton className="mt-1.5 h-5 w-20" />
                ) : (
                  <p className="mt-0.5 text-lg font-bold tabular-nums text-red-800">{formatEuro(balances.youOwe)}</p>
                )}
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 ring-1 ring-emerald-100">
                <p className="text-xs font-medium text-emerald-700">You are owed</p>
                {balances.loading ? (
                  <Skeleton className="mt-1.5 h-5 w-20" />
                ) : (
                  <p className="mt-0.5 text-lg font-bold tabular-nums text-emerald-800">{formatEuro(balances.owedToYou)}</p>
                )}
              </div>
            </div>
          )}
          {groups.length === 0 ? (
            <p className="mt-4 text-sm text-gray-500">No groups yet.</p>
          ) : (
            <ul className="mt-3 space-y-1">
              {groups.map((g) => {
                const active = g.id === selectedGroup?.id;
                return (
                  <li key={g.id}>
                    <button
                      type="button"
                      onClick={() => openGroup(g.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition ${
                        active ? "bg-blue-50 ring-1 ring-blue-200" : "hover:bg-gray-50"
                      }`}
                    >
                      <span
                        className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center ${
                          active ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        <UsersIcon size={16} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium text-gray-900 truncate">{g.name}</span>
                        <span className="block text-xs text-gray-500">{g.members} members</span>
                      </span>
                      <BalancePill balance={balances.byGroup[g.id]} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {/* Recent expenses */}
        <Card className="lg:col-span-2 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Recent expenses</h2>
            {recent.length > 0 && (
              <Link to="/mainpage" className="text-sm font-medium text-blue-600 hover:text-blue-700">
                See all →
              </Link>
            )}
          </div>
          {recent.length === 0 ? (
            <div className="mt-4 flex flex-col items-center text-center py-6">
              <img src="/assets/unDrawImages/undraw_personal-finance_xpqg.png" alt="" className="h-24 object-contain opacity-90" />
              <p className="mt-3 font-medium text-gray-900">No expenses yet</p>
              <p className="text-sm text-gray-500">
                {selectedGroup ? `Add the first expense to ${selectedGroup.name}.` : "Join a group to start."}
              </p>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-gray-100">
              {recent.map((e) => (
                <li key={e.id} className="py-3 flex items-center gap-3 sm:gap-4">
                  <CategoryBadge category={e.category} />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-900 truncate">{e.description}</p>
                    <p className="text-xs text-gray-500 truncate">
                      <span className="font-medium text-gray-600">{e.userName || "Unknown"}</span> · {e.category}
                    </p>
                  </div>
                  <time
                    dateTime={isNaN(new Date(e.date).getTime()) ? undefined : new Date(e.date).toISOString()}
                    className="hidden sm:block shrink-0 text-xs text-gray-500"
                  >
                    {relativeDate(e.date)}
                  </time>
                  <div className="shrink-0 text-right">
                    <p className="font-semibold tabular-nums text-gray-900">{formatEuro(parseAmount(e.amount))}</p>
                    <p className="sm:hidden text-xs text-gray-500">{relativeDate(e.date)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
};

// Same layout as the dashboard, so nothing jumps when the data arrives
const DashboardSkeleton = () => (
  <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6" role="status" aria-label="Loading your dashboard">
    <div>
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-3 h-8 w-80 max-w-full" />
      <Skeleton className="mt-3 h-4 w-64 max-w-full" />
    </div>
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2 p-6">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="mt-3 h-7 w-48" />
        <div className="mt-6 grid gap-3 grid-cols-2 sm:grid-cols-3">
          <Skeleton className="col-span-2 sm:col-span-1 h-20 rounded-xl" />
          {[0, 1].map((i) => (
            <Skeleton key={i} className="h-16 sm:h-20 rounded-xl" />
          ))}
        </div>
      </Card>
      <Card className="p-6 space-y-3">
        <Skeleton className="h-5 w-32" />
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-11 rounded-xl" />
        ))}
      </Card>
    </div>
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="p-6 space-y-3">
        <Skeleton className="h-5 w-28" />
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-12 rounded-xl" />
        ))}
      </Card>
      <Card className="lg:col-span-2 p-6 space-y-4">
        <Skeleton className="h-5 w-40" />
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-9" />
        ))}
      </Card>
    </div>
  </div>
);

// The user's balance in one group: green when owed, red when owing
const BalancePill = ({ balance }: { balance?: GroupBalance }) => {
  if (!balance) return <Skeleton className="h-6 w-16 rounded-full" />;
  const { balance: b } = balance;
  if (Math.abs(b) < 0.005) {
    return <span className="shrink-0 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500">Settled</span>;
  }
  const owed = b > 0;
  return (
    <span
      className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-semibold tabular-nums ${
        owed ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"
      }`}
      title={owed ? "Others owe you" : "You owe"}
    >
      {owed ? "+" : "−"}
      {formatEuro(Math.abs(b))}
    </span>
  );
};

const QuickAction = ({
  to,
  onClick,
  icon,
  title,
  text,
}: {
  to: string;
  /** When given, acts on this page instead of navigating */
  onClick?: () => void;
  icon: ReactNode;
  title: string;
  text: string;
}) => {
  // Below lg: compact tiles in one row (icon over title); lg: a list with descriptions
  const className =
    "group w-full flex flex-col lg:flex-row items-center gap-1.5 lg:gap-3 px-1 py-2.5 lg:px-3 rounded-xl text-center lg:text-left hover:bg-gray-50 transition";
  const content = (
    <>
      <span className="w-9 h-9 shrink-0 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-100">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-xs sm:text-sm lg:text-base font-medium text-gray-900 leading-tight">{title}</span>
        <span className="hidden lg:block text-xs text-gray-500">{text}</span>
      </span>
    </>
  );
  return onClick ? (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  ) : (
    <Link to={to} className={className}>
      {content}
    </Link>
  );
};

const ChartIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="18" y1="20" x2="18" y2="10" />
    <line x1="12" y1="20" x2="12" y2="4" />
    <line x1="6" y1="20" x2="6" y2="14" />
  </svg>
);

export default Dashboard;
