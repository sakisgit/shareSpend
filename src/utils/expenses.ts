import type { Expense } from "../types/types";

/**
 * Whether an expense was added by the current user. Uses the account id, so
 * renaming yourself or sharing a nickname with someone doesn't mix things up.
 * Falls back to the display name for expenses without an owner id.
 */
export const isOwnExpense = (expense: Expense, userId: string | null | undefined, displayName: string) => {
  if (expense.userId && userId) return expense.userId === userId;
  return !!displayName && expense.userName === displayName;
};
