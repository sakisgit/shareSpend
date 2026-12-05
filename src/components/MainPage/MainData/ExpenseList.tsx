import { useAppContext } from "../../../contexts/AppContext";
import { Card, formatEuro, parseAmount } from "./ui";

// A stable colour per category, so the same category always looks the same
const badgeColors = [
  "bg-blue-100 text-blue-700",
  "bg-orange-100 text-orange-700",
  "bg-emerald-100 text-emerald-700",
  "bg-violet-100 text-violet-700",
  "bg-pink-100 text-pink-700",
  "bg-amber-100 text-amber-700",
  "bg-cyan-100 text-cyan-700",
];
const colorFor = (category: string) => {
  const key = category.trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return badgeColors[hash % badgeColors.length];
};

const IconButton = ({
  title,
  onClick,
  className,
  children,
}: {
  title: string;
  onClick: () => void;
  className: string;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    onClick={onClick}
    className={`p-2 rounded-lg text-gray-400 transition ${className}`}
  >
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  </button>
);

const ExpenseList = () => {
  const { expenses, clearExpenses, deleteExpense, checkExpense } = useAppContext();

  const total = expenses.reduce((sum, e) => sum + parseAmount(e.amount), 0);

  const handleClearList = async () => {
    if (window.confirm("Delete all expenses of this group?")) await clearExpenses();
  };

  const handleDelete = async (id: number, description: string) => {
    if (window.confirm(`Delete “${description}”?`)) await deleteExpense(id);
  };

  const handleCheck = async (id: number) => {
    const expense = expenses.find((exp) => exp.id === id);
    if (!expense) return;
    const who = expense.userName || "this person";
    if (window.confirm(`Did ${who} get paid back ${formatEuro(parseAmount(expense.amount))}?`)) {
      await checkExpense(id);
    }
  };

  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="px-6 pt-6 pb-4 flex items-start justify-between gap-4 border-b border-gray-100">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Expenses</h2>
          <p className="mt-1 text-sm text-gray-500">
            {expenses.length === 0
              ? "Nothing here yet"
              : `${expenses.length} ${expenses.length === 1 ? "expense" : "expenses"} · ${formatEuro(total)}`}
          </p>
        </div>
        {expenses.length > 0 && (
          <button
            type="button"
            onClick={handleClearList}
            className="shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-500 hover:text-red-600 hover:bg-red-50 transition"
          >
            Clear all
          </button>
        )}
      </div>

      {expenses.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-12">
          <img src="/assets/unDrawImages/undraw_personal-finance_xpqg.png" alt="" className="h-28 object-contain opacity-90" />
          <p className="mt-4 font-medium text-gray-900">No expenses yet</p>
          <p className="mt-1 text-sm text-gray-500">Add your first expense with the form.</p>
        </div>
      ) : (
        <ul className="divide-y divide-gray-100 overflow-y-auto max-h-[28rem]">
          {expenses.map((expense) => (
            <li key={expense.id} className="group px-6 py-3.5 flex items-center gap-4 hover:bg-gray-50 transition-colors">
              <span
                className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold ${colorFor(expense.category)}`}
                aria-hidden="true"
              >
                {expense.category.trim().charAt(0).toUpperCase() || "?"}
              </span>

              <div className="min-w-0 flex-1">
                <p className="font-medium text-gray-900 truncate">{expense.description}</p>
                <p className="text-xs text-gray-500 truncate">
                  <span className="font-medium text-gray-600">{expense.userName || "Unknown"}</span>
                  {" · "}
                  {expense.category}
                  {expense.date &&
                    ` · ${expense.date.toLocaleDateString("el-GR", { day: "2-digit", month: "2-digit", year: "numeric" })}`}
                </p>
              </div>

              <p className="shrink-0 font-semibold text-gray-900 tabular-nums">{formatEuro(parseAmount(expense.amount))}</p>

              <div className="shrink-0 flex sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity">
                <IconButton title="Mark as paid back" onClick={() => handleCheck(expense.id)} className="hover:text-emerald-600 hover:bg-emerald-50">
                  <polyline points="20 6 9 17 4 12" />
                </IconButton>
                <IconButton title="Delete expense" onClick={() => handleDelete(expense.id, expense.description)} className="hover:text-red-600 hover:bg-red-50">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  <path d="M10 11v6M14 11v6" />
                  <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                </IconButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
};

export default ExpenseList;
