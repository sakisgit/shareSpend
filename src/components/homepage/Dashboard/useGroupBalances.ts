import { useEffect, useMemo, useState } from "react";
import { useAppContext } from "../../../contexts/AppContext";
import { fetchExpensesByGroup } from "../../../services/supabaseService";
import { parseAmount } from "../../MainPage/MainData/ui";
import type { Expense, Group } from "../../../types/types";
import { isOwnExpense } from "../../../utils/expenses";
import useSession from "../../../hooks/useSession";

export interface GroupBalance {
  total: number;
  /** What the user paid in this group */
  mine: number;
  /** Positive: others owe the user. Negative: the user owes. */
  balance: number;
}

// Same maths as the group page: what you paid minus an equal share of the total
const computeBalance = (group: Group, expenses: Expense[], userId: string | undefined, me: string): GroupBalance => {
  const total = expenses.reduce((sum, e) => sum + parseAmount(e.amount), 0);
  const mine = expenses.filter((e) => isOwnExpense(e, userId, me)).reduce((sum, e) => sum + parseAmount(e.amount), 0);
  const share = group.members >= 2 ? total / group.members : 0;
  return { total, mine, balance: mine - share };
};

/** The user's balance in every group, plus the overall amounts owed either way */
const useGroupBalances = () => {
  const { groups, selectedGroup, expenses, groupData } = useAppContext();
  const me = (groupData.nicknameUser || groupData.userName || "").trim();
  const userId = useSession()?.user.id;
  const [otherExpenses, setOtherExpenses] = useState<Record<string, Expense[]>>({});
  const [loading, setLoading] = useState(true);

  // The selected group's expenses are already live in the context; fetch the rest
  const otherIds = groups
    .filter((g) => g.id !== selectedGroup?.id)
    .map((g) => g.id)
    .join(",");

  useEffect(() => {
    let cancelled = false;
    const ids = otherIds ? otherIds.split(",") : [];
    setLoading(true);
    Promise.all(ids.map((id) => fetchExpensesByGroup(id).then((list) => [id, list] as const)))
      .then((entries) => {
        if (!cancelled) setOtherExpenses(Object.fromEntries(entries));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [otherIds]);

  return useMemo(() => {
    const byGroup: Record<string, GroupBalance> = {};
    groups.forEach((g) => {
      const list = g.id === selectedGroup?.id ? expenses : otherExpenses[g.id];
      if (list) byGroup[g.id] = computeBalance(g, list, userId, me);
    });

    const values = Object.values(byGroup);
    const owedToYou = values.filter((b) => b.balance > 0.005).reduce((s, b) => s + b.balance, 0);
    const youOwe = values.filter((b) => b.balance < -0.005).reduce((s, b) => s - b.balance, 0);

    return { byGroup, owedToYou, youOwe, loading };
  }, [groups, selectedGroup, expenses, otherExpenses, userId, me, loading]);
};

export default useGroupBalances;
