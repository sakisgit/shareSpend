import { Link } from "react-router-dom";

// A small, static preview of the app – shows what a group looks like inside ShareSpend
const sampleExpenses = [
  { who: "Maria", what: "Groceries", category: "Food", amount: "64,20 €", color: "bg-orange-100 text-orange-700" },
  { who: "You", what: "Ferry tickets", category: "Transport", amount: "120,00 €", color: "bg-blue-100 text-blue-700" },
  { who: "Nikos", what: "Dinner at the port", category: "Food", amount: "86,50 €", color: "bg-orange-100 text-orange-700" },
];

const AppPreview = () => (
  <div className="relative w-full max-w-md mx-auto">
    {/* Glow */}
    <div className="absolute -inset-6 bg-gradient-to-tr from-blue-200 via-indigo-100 to-yellow-100 rounded-[2.5rem] blur-2xl opacity-70" />

    <div className="relative bg-white rounded-2xl shadow-2xl ring-1 ring-gray-200/70 overflow-hidden">
      {/* Group header */}
      <div className="px-5 pt-5 pb-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500">Group</p>
          <p className="text-lg font-semibold text-gray-900">Summer trip ⛵</p>
        </div>
        <div className="flex -space-x-2">
          {["bg-blue-500", "bg-orange-400", "bg-emerald-500", "bg-violet-500"].map((c, i) => (
            <span key={i} className={`w-8 h-8 rounded-full ring-2 ring-white ${c}`} />
          ))}
        </div>
      </div>

      {/* Expenses */}
      <ul className="divide-y divide-gray-100">
        {sampleExpenses.map((e) => (
          <li key={e.what} className="px-5 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{e.what}</p>
              <p className="text-xs text-gray-500">
                paid by {e.who} ·{" "}
                <span className={`inline-block px-1.5 py-0.5 rounded ${e.color} font-medium`}>{e.category}</span>
              </p>
            </div>
            <p className="text-sm font-semibold text-gray-900 tabular-nums">{e.amount}</p>
          </li>
        ))}
      </ul>

      {/* Balance */}
      <div className="m-4 p-4 rounded-xl bg-emerald-50 ring-1 ring-emerald-200 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-emerald-700">▲ You are owed</p>
          <p className="text-2xl font-bold text-emerald-800 tabular-nums">52,32 €</p>
        </div>
        <span className="text-xs font-semibold text-emerald-700 bg-white px-3 py-1.5 rounded-lg ring-1 ring-emerald-200">
          Settle up
        </span>
      </div>
    </div>
  </div>
);

const Hero = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/70 to-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 md:pt-24 md:pb-28 grid md:grid-cols-2 gap-14 items-center">
        {/* Copy */}
        <div className="text-center md:text-left">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white ring-1 ring-blue-100 text-sm font-medium text-blue-700 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-yellow-400" />
            100% free · no ads
          </span>

          <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-gray-900 leading-[1.05]">
            Split expenses.
            <br />
            <span className="text-blue-600">Stay friends.</span>
          </h1>

          <p className="mt-6 text-lg text-gray-600 max-w-xl mx-auto md:mx-0">
            ShareSpend keeps track of who paid what in your group – trips, flatmates, nights out – and
            shows everyone exactly how much they owe.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
            <Link
              to="/sharespend"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition"
            >
              Get started
              <span aria-hidden="true">→</span>
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-white text-gray-800 font-semibold ring-1 ring-gray-200 hover:bg-gray-50 transition"
            >
              How it works
            </a>
          </div>
        </div>

        {/* Preview */}
        <AppPreview />
      </div>
    </section>
  );
};

export default Hero;
