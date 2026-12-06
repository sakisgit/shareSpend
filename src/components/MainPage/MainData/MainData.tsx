import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAppContext } from "../../../contexts/AppContext";
import GroupDetails from "./GroupDetails";
import AddExpense from "./AddExpense";
import ExpenseList from "./ExpenseList";
import BalanceSummary from "./BalanceSummary";
import GroupSelector from "./GroupSelector/GroupSelector";

const MainData = () => {
  const { addExpense, selectedGroup } = useAppContext();
  const { hash, key } = useLocation();

  // Scroll to a section when linked with a hash, e.g. /mainpage#settings
  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" }), 300);
    return () => clearTimeout(t);
  }, [hash, key]);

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

export default MainData;
