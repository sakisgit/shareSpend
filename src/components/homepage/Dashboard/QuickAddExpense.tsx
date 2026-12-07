import { useMemo, useState, type FormEvent } from "react";
import { useAppContext } from "../../../contexts/AppContext";
import { inputClass } from "../../MainPage/MainData/ui";
import { sanitizeAmount, suggestCategories, validateExpense } from "../../MainPage/MainData/expenseHelpers";
import { toast } from "../../../toast/toast";

export const QUICK_ADD_INPUT_ID = "quick-add-amount";

// One-row expense form for the home dashboard; adds to the current group
const QuickAddExpense = () => {
  const { addExpense, expenses, selectedGroup } = useAppContext();
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const categories = useMemo(() => suggestCategories(expenses), [expenses]);

  if (!selectedGroup) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const invalid = validateExpense(amount, description, category);
    if (invalid) return setError(invalid);

    setSaving(true);
    try {
      await addExpense(amount, description.trim(), category.trim());
      toast.success(`Added ${Number(amount).toFixed(2).replace(".", ",")} € to ${selectedGroup.name}`, description.trim());
      setAmount("");
      setDescription("");
      setCategory("");
      document.getElementById(QUICK_ADD_INPUT_ID)?.focus();
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Couldn't add the expense. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 pt-5 border-t border-gray-100" aria-label="Quick add expense">
      <p className="text-sm font-semibold text-gray-900">Quick add</p>
      <div className="mt-2 grid gap-2 grid-cols-2 sm:grid-cols-[8rem_minmax(0,1fr)_10rem_auto]">
        <div className="relative">
          <label htmlFor={QUICK_ADD_INPUT_ID} className="sr-only">
            Amount
          </label>
          <input
            id={QUICK_ADD_INPUT_ID}
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(sanitizeAmount(e.target.value))}
            placeholder="0.00"
            className={`${inputClass} pr-8 font-semibold tabular-nums`}
          />
          <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 font-semibold">€</span>
        </div>
        <div className="col-span-2 sm:col-span-1 order-first sm:order-none">
          <label htmlFor="quick-add-description" className="sr-only">
            Description
          </label>
          <input
            id="quick-add-description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What was it? e.g. Dinner"
            maxLength={30}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="quick-add-category" className="sr-only">
            Category
          </label>
          <input
            id="quick-add-category"
            type="text"
            list="quick-add-categories"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category"
            maxLength={20}
            className={inputClass}
          />
          <datalist id="quick-add-categories">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="col-span-2 sm:col-span-1 px-4 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 shadow-sm disabled:opacity-60 transition"
        >
          {saving ? "Adding…" : "+ Add"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </form>
  );
};

export default QuickAddExpense;
