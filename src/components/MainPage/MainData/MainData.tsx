import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAppContext } from "../../../contexts/AppContext";
import GroupDetails from "./GroupDetails";
import AddExpense from "./AddExpense";
import ExpenseList from "./ExpenseList";
import BalanceSummary from "./BalanceSummary";
import GroupSelector from "./GroupSelector/GroupSelector";
import { Card, Skeleton } from "./ui";

const MainData = () => {
  const { addExpense, selectedGroup, isDataLoading } = useAppContext();
  const { hash, key } = useLocation();

  // Scroll to a section when linked with a hash, e.g. /mainpage#settings
  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" }), 300);
    return () => clearTimeout(t);
  }, [hash, key]);

  if (isDataLoading) return <MainDataSkeleton />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      {/* Title, group switcher, create/join */}
      <GroupSelector />

      {/* Balances and expenses only make sense inside a group */}
      {selectedGroup && (
        <>
          <BalanceSummary />

          <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start">
            <AddExpense onAddExpense={addExpense} />
            <ExpenseList />
          </div>
        </>
      )}

      {/* Profile & group info */}
      <GroupDetails />
    </div>
  );
};

// Mirrors the page layout while groups and expenses load
const MainDataSkeleton = () => (
  <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6" role="status" aria-label="Loading your group">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <Skeleton className="h-4 w-24" />
        <Skeleton className="mt-3 h-8 w-56" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-10 w-28 rounded-xl" />
        <Skeleton className="h-10 w-28 rounded-xl" />
      </div>
    </div>
    <div className="flex gap-2">
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-9 w-24 rounded-xl" />
      ))}
    </div>
    <div className="grid gap-3 sm:gap-4 grid-cols-3 lg:grid-cols-4">
      <Skeleton className="col-span-3 lg:col-span-1 h-28 rounded-2xl" />
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-28 rounded-2xl" />
      ))}
    </div>
    <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start">
      <Card className="p-6 space-y-4">
        <Skeleton className="h-5 w-36" />
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-11 rounded-xl" />
        ))}
        <Skeleton className="h-11 rounded-xl" />
      </Card>
      <Card className="p-6 space-y-4">
        <Skeleton className="h-5 w-28" />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-4">
            <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-16" />
          </div>
        ))}
      </Card>
    </div>
  </div>
);

export default MainData;
