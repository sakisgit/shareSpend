import type { Expense } from "../../../types/types";

export const DEFAULT_CATEGORIES = ["Food", "Groceries", "Transport", "Accommodation", "Drinks", "Entertainment", "Bills"];

/** Keeps only digits and one decimal separator (comma becomes dot), max 2 decimals */
export const sanitizeAmount = (raw: string) => {
  let value = raw.replace(",", ".").replace(/[^\d.]/g, "");
  const [whole, ...rest] = value.split(".");
  if (rest.length) value = `${whole}.${rest.join("").slice(0, 2)}`;
  return value;
};

/** Categories already used in the group first, then common ones, without duplicates */
export const suggestCategories = (expenses: Expense[]) => {
  const used = expenses.map((e) => e.category.trim()).filter(Boolean);
  const seen = new Set<string>();
  return [...used, ...DEFAULT_CATEGORIES].filter((c) => {
    const key = c.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

/** Same rules as the database expects; returns an error message or null */
export const validateExpense = (amount: string, description: string, category: string) => {
  if (!amount || !description.trim() || !category.trim()) return "Please fill in all fields.";
  const amountNumber = Number(amount);
  if (isNaN(amountNumber) || amountNumber <= 0) return "The amount must be greater than 0.";
  if (description.length > 30) return "The description can be up to 30 characters.";
  if (category.length > 20) return "The category can be up to 20 characters.";
  return null;
};
