import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { useAppContext } from "../../../contexts/AppContext";
import { Button, Card, inputClass, labelClass } from "./ui";

interface AddExpenseProps {
  onAddExpense: (amount: string, description: string, category: string) => Promise<void>;
}

const DEFAULT_CATEGORIES = ["Food", "Groceries", "Transport", "Accommodation", "Drinks", "Entertainment", "Bills"];

const AddExpense = ({ onAddExpense }: AddExpenseProps) => {
  const { selectedGroup, expenses } = useAppContext();
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [added, setAdded] = useState(false);

  // Suggest categories already used in the group first, then common ones
  const categories = useMemo(() => {
    const used = expenses.map((e) => e.category.trim()).filter(Boolean);
    const seen = new Set<string>();
    return [...used, ...DEFAULT_CATEGORIES].filter((c) => {
      const key = c.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [expenses]);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 2500);
    return () => clearTimeout(t);
  }, [added]);

  const handleAmountChange = (e: ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(",", ".").replace(/[^\d.]/g, "");
    const [whole, ...rest] = value.split(".");
    if (rest.length) value = `${whole}.${rest.join("").slice(0, 2)}`;
    setAmount(value);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedGroup) return setError("Create or join a group first.");
    if (!amount || !description.trim() || !category.trim()) return setError("Please fill in all fields.");
    const amountNumber = Number(amount);
    if (isNaN(amountNumber) || amountNumber <= 0) return setError("The amount must be greater than 0.");
    if (description.length > 30) return setError("The description can be up to 30 characters.");
    if (category.length > 20) return setError("The category can be up to 20 characters.");

    setSaving(true);
    try {
      await onAddExpense(amount, description.trim(), category.trim());
      setAmount("");
      setDescription("");
      setCategory("");
      setAdded(true);
    } catch {
      setError("Couldn't add the expense. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const disabled = !selectedGroup;

  return (
    <Card className="p-6">
      <h2 className="text-lg font-bold text-gray-900">Add an expense</h2>
      <p className="mt-1 text-sm text-gray-500">
        {selectedGroup ? (
          <>
            Adding to <strong className="text-gray-700">{selectedGroup.name}</strong>
          </>
        ) : (
          "Create or join a group to start adding expenses."
        )}
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label htmlFor="expense-amount" className={labelClass}>
            Amount
          </label>
          <div className="relative">
            <input
              id="expense-amount"
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={handleAmountChange}
              placeholder="0.00"
              disabled={disabled}
              className={`${inputClass} pr-10 text-lg font-semibold tabular-nums`}
            />
            <span className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 font-semibold">€</span>
          </div>
        </div>

        <div>
          <label htmlFor="expense-description" className={labelClass}>
            Description
          </label>
          <input
            id="expense-description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Dinner at the port"
            maxLength={30}
            disabled={disabled}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="expense-category" className={labelClass}>
            Category
          </label>
          <input
            id="expense-category"
            type="text"
            list="expense-categories"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. Food"
            maxLength={20}
            disabled={disabled}
            className={inputClass}
          />
          <datalist id="expense-categories">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          {!disabled && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {categories.slice(0, 5).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                    category.toLowerCase() === c.toLowerCase()
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>

        {error && (
          <p role="alert" className="px-3.5 py-2.5 rounded-xl bg-red-50 ring-1 ring-red-200 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={disabled || saving} className="flex-1">
            {saving ? "Adding…" : "+ Add expense"}
          </Button>
          {added && (
            <span role="status" className="text-sm font-medium text-emerald-600">
              Added ✓
            </span>
          )}
        </div>
      </form>
    </Card>
  );
};

export default AddExpense;
