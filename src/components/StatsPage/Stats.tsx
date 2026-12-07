import { useMemo, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  LabelList,
  Cell,
} from "recharts";
import Footer from "../homepage/Footer/Footer";
import Header from "../homepage/Header/Header";
import { Skeleton } from "../MainPage/MainData/ui";
import { useAppContext } from "../../contexts/AppContext";
import useSession from "../../hooks/useSession";
import type { Expense } from "../../types/types";

// ---------- Design tokens (validated: blue/orange pass CVD + normal-vision checks) ----------
const C = {
  series1: "#257de0", // blue  – main series
  series2: "#f47230", // orange – highlights "you"
  grid: "#ececec",
  axis: "#8a8a8a",
  textPrimary: "#191919",
  textSecondary: "#666666",
  good: "#0a8a2a",
  critical: "#d03b3b",
};

const MAX_CATEGORIES = 7; // anything beyond folds into "Other"

const euro = (n: number) =>
  `${n.toLocaleString("el-GR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\u00A0€`;
// Non-breaking space keeps chart labels like "297 €" on one line
const euroShort = (n: number) =>
  n >= 1000
    ? `${(n / 1000).toLocaleString("el-GR", { maximumFractionDigits: 1 })}k\u00A0€`
    : `${Math.round(n)}\u00A0€`;

const normalizeCategory = (raw: string) => {
  const s = (raw || "").trim().toLowerCase();
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "Uncategorized";
};

// ---------- Example data for visitors who are not logged in ----------
const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};
const demoRows: [string, string, string, string, number][] = [
  ["120.00", "Ferry tickets", "Transport", "You", 6],
  ["64.20", "Groceries", "Groceries", "Maria", 6],
  ["210.00", "Apartment", "Accommodation", "Nikos", 5],
  ["86.50", "Dinner at the port", "Food", "Nikos", 5],
  ["38.00", "Beach bar", "Drinks", "Eleni", 4],
  ["45.00", "Scooter rental", "Transport", "Maria", 3],
  ["72.40", "Taverna", "Food", "You", 3],
  ["27.80", "Supermarket", "Groceries", "Eleni", 2],
  ["54.00", "Cocktails", "Drinks", "You", 1],
  ["58.60", "Seafood lunch", "Food", "Maria", 0],
];
const DEMO_EXPENSES: Expense[] = demoRows.map(([amount, description, category, userName, ago], i) => ({
  id: i + 1,
  amount,
  description,
  category,
  userName,
  date: daysAgo(ago),
}));
const DEMO_MEMBERS = 4;
const DEMO_ME = "You";

const computeStats = (expenses: Expense[]) => {
  const items = expenses.map((e) => ({
    amount: parseFloat(e.amount) || 0,
    category: normalizeCategory(e.category),
    user: (e.userName || "Unknown").trim() || "Unknown",
    date: new Date(e.date),
  }));

  const total = items.reduce((s, e) => s + e.amount, 0);

  // By category, largest first, tail folded into "Other"
  const catMap = new Map<string, { value: number; count: number }>();
  items.forEach((e) => {
    const c = catMap.get(e.category) ?? { value: 0, count: 0 };
    c.value += e.amount;
    c.count += 1;
    catMap.set(e.category, c);
  });
  let categories = Array.from(catMap, ([name, v]) => ({ name, ...v })).sort((a, b) => b.value - a.value);
  if (categories.length > MAX_CATEGORIES) {
    const head = categories.slice(0, MAX_CATEGORIES - 1);
    const tail = categories.slice(MAX_CATEGORIES - 1);
    head.push({
      name: "Other",
      value: tail.reduce((s, c) => s + c.value, 0),
      count: tail.reduce((s, c) => s + c.count, 0),
    });
    categories = head;
  }

  // By member
  const userMap = new Map<string, { value: number; count: number }>();
  items.forEach((e) => {
    const u = userMap.get(e.user) ?? { value: 0, count: 0 };
    u.value += e.amount;
    u.count += 1;
    userMap.set(e.user, u);
  });
  const members = Array.from(userMap, ([name, v]) => ({ name, ...v })).sort((a, b) => b.value - a.value);

  // Cumulative spending over time (by day)
  const dayMap = new Map<string, number>();
  items
    .filter((e) => !isNaN(e.date.getTime()))
    .forEach((e) => {
      const key = e.date.toISOString().slice(0, 10);
      dayMap.set(key, (dayMap.get(key) ?? 0) + e.amount);
    });
  let running = 0;
  const timeline = Array.from(dayMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([day, v]) => {
      running += v;
      return {
        name: new Date(day).toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
        value: Math.round(running * 100) / 100,
      };
    });

  return { total, categories, members, timeline, count: items.length };
};

// ---------- Small building blocks ----------
const Card = ({
  title,
  subtitle,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}) => (
  <div className={`bg-white rounded-2xl shadow-sm ring-1 ring-gray-100 p-6 ${className}`}>
    <h2 className="text-base font-semibold text-gray-900">{title}</h2>
    {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
    <div className="mt-5">{children}</div>
  </div>
);

const StatTile = ({
  label,
  value,
  hint,
  tone = "neutral",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "neutral" | "good" | "critical";
}) => {
  const toneClass =
    tone === "good" ? "text-green-700" : tone === "critical" ? "text-red-600" : "text-gray-900";
  return (
    <div className="bg-white rounded-2xl shadow-sm ring-1 ring-gray-100 p-4 sm:p-5 min-w-0">
      <p className="text-xs sm:text-sm font-medium text-gray-500">{label}</p>
      <p className={`text-xl sm:text-3xl font-bold tracking-tight mt-1 sm:mt-2 tabular-nums whitespace-nowrap ${toneClass}`}>{value}</p>
      {hint && <p className="text-xs text-gray-500 mt-1">{hint}</p>}
    </div>
  );
};

const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="bg-white rounded-lg shadow-lg ring-1 ring-gray-200 px-3 py-2 text-sm">
      <p className="font-medium text-gray-900">{label ?? p.payload?.name}</p>
      <p className="text-gray-600 tabular-nums">
        {euro(p.value)}
        {p.payload?.count != null && (
          <span className="text-gray-400"> · {p.payload.count} expense{p.payload.count === 1 ? "" : "s"}</span>
        )}
      </p>
    </div>
  );
};

const DataTable = ({ rows, nameHeader }: { rows: { name: string; value: number }[]; nameHeader: string }) => (
  <details className="mt-4 text-sm group">
    <summary className="cursor-pointer text-gray-500 hover:text-gray-800 select-none">Show as table</summary>
    <table className="mt-2 w-full">
      <thead>
        <tr className="text-left text-gray-500 border-b">
          <th className="py-1 font-medium">{nameHeader}</th>
          <th className="py-1 font-medium text-right">Amount</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.name} className="border-b border-gray-50">
            <td className="py-1 text-gray-800">{r.name}</td>
            <td className="py-1 text-right tabular-nums text-gray-800">{euro(r.value)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </details>
);

const axisProps = {
  stroke: C.axis,
  tick: { fill: C.textSecondary, fontSize: 12 },
  tickLine: false,
  axisLine: false,
};

// ---------- Page ----------
const Stats = () => {
  const ctx = useAppContext();
  const session = useSession();
  // Visitors see the page filled with example data instead of an empty state
  const isDemo = session === null;
  const isLoading = session === undefined || (!isDemo && ctx.isDataLoading);

  const expenses = isDemo ? DEMO_EXPENSES : ctx.expenses;
  const stats = useMemo(() => computeStats(expenses), [expenses]);

  const activeUsers = isDemo ? DEMO_MEMBERS : ctx.groupData.activeUsers;
  const balance = isDemo ? stats.total / DEMO_MEMBERS : ctx.balance;
  const myName = isDemo ? DEMO_ME : (ctx.groupData.nicknameUser || ctx.groupData.userName || "").trim();
  const userExpenses = isDemo ? stats.members.find((m) => m.name === DEMO_ME)?.value ?? 0 : ctx.groupData.userExpenses;
  const userBalance = isDemo ? userExpenses - balance : ctx.userBalance;
  const groupName = isDemo ? "Summer trip ⛵" : ctx.selectedGroup?.name || ctx.groupData.groupName;
  const myShare = stats.total > 0 ? (userExpenses / stats.total) * 100 : 0;
  const hasData = stats.count > 0;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Statistics</h1>
          <p className="text-gray-500 mt-1">
            {groupName ? (
              <>
                {isDemo ? "Example: " : "Spending overview for "}
                <span className="font-medium text-gray-800">{groupName}</span>
              </>
            ) : (
              "Spending overview for your group"
            )}
          </p>
        </div>

        {isDemo && (
          <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1">
              <p className="font-semibold">This is a preview with example data</p>
              <p className="mt-0.5 text-sm text-blue-100">
                Log in to see where your own group's money goes, who paid what and how spending grows.
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Link
                to="/loginpage"
                className="flex-1 sm:flex-none text-center px-4 py-2 rounded-lg text-sm font-semibold bg-white text-blue-700 hover:bg-blue-50 transition"
              >
                Log in
              </Link>
              <Link
                to="/sharespend"
                className="flex-1 sm:flex-none text-center px-4 py-2 rounded-lg text-sm font-semibold ring-1 ring-white/60 text-white hover:bg-white/10 transition"
              >
                Get started
              </Link>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="space-y-6" role="status" aria-label="Loading statistics">
            <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 rounded-2xl" />
              ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <Skeleton className="h-72 rounded-2xl" />
              <Skeleton className="h-72 rounded-2xl" />
            </div>
          </div>
        ) : !hasData ? (
          <div className="bg-white rounded-2xl shadow-sm ring-1 ring-gray-100 p-12 text-center">
            <img
              src="/assets/unDrawImages/undraw_personal-finance_xpqg.png"
              alt=""
              className="mx-auto h-40 object-contain opacity-90"
            />
            <h2 className="mt-6 text-lg font-semibold text-gray-900">No expenses yet</h2>
            <p className="mt-1 text-gray-500">
              Add a few expenses to your group — your charts will show up here.
            </p>
            <Link
              to="/mainpage"
              className="inline-block mt-6 px-5 py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition"
            >
              Go to my group
            </Link>
          </div>
        ) : (
          <>
            {/* KPI tiles */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <StatTile
                label="Group total"
                value={euro(stats.total)}
                hint={`${stats.count} expense${stats.count === 1 ? "" : "s"}`}
              />
              <StatTile label="You paid" value={euro(userExpenses)} hint={`${myShare.toFixed(0)}% of the total`} />
              <StatTile
                label="Fair share per person"
                value={euro(balance)}
                hint={`Split between ${activeUsers} members`}
              />
              <StatTile
                label={userBalance < 0 ? "You owe" : userBalance > 0 ? "You are owed" : "Balance"}
                value={euro(Math.abs(userBalance))}
                hint={userBalance < 0 ? "▼ Below your fair share" : userBalance > 0 ? "▲ Above your fair share" : "● All settled"}
                tone={userBalance < 0 ? "critical" : userBalance > 0 ? "good" : "neutral"}
              />
            </section>

            {/* Your share meter */}
            <Card
              title="Your contribution"
              subtitle="What you paid compared with your fair share"
              className="mt-6"
            >
              {(() => {
                const scaleMax = Math.max(userExpenses, balance, 1) * 1.1;
                const paidPct = (userExpenses / scaleMax) * 100;
                const sharePct = (balance / scaleMax) * 100;
                return (
                  <div>
                    <div className="relative h-4 rounded-full bg-gray-100">
                      <div
                        className="absolute inset-y-0 left-0 rounded-full transition-all duration-700"
                        style={{ width: `${paidPct}%`, background: C.series2 }}
                      />
                      {balance > 0 && (
                        <div
                          className="absolute -top-1.5 -bottom-1.5 w-0.5 bg-gray-800"
                          style={{ left: `${sharePct}%` }}
                          title={`Fair share: ${euro(balance)}`}
                        />
                      )}
                    </div>
                    <div className="flex flex-wrap gap-x-6 gap-y-1 mt-3 text-sm text-gray-600">
                      <span className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-sm" style={{ background: C.series2 }} />
                        You paid <span className="font-semibold text-gray-900 tabular-nums">{euro(userExpenses)}</span>
                      </span>
                      {balance > 0 && (
                        <span className="flex items-center gap-2">
                          <span className="w-0.5 h-3 bg-gray-800" />
                          Fair share <span className="font-semibold text-gray-900 tabular-nums">{euro(balance)}</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })()}
            </Card>

            {/* Charts grid */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              {/* By category */}
              <Card title="Where the money goes" subtitle="Total spent per category">
                <ResponsiveContainer width="100%" height={Math.max(160, stats.categories.length * 44)}>
                  <BarChart
                    data={stats.categories}
                    layout="vertical"
                    margin={{ top: 0, right: 72, bottom: 0, left: 0 }}
                    barCategoryGap={8}
                  >
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="name" width={110} {...axisProps} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f5f7fb" }} />
                    <Bar dataKey="value" fill={C.series1} radius={[0, 4, 4, 0]} maxBarSize={28} animationDuration={700}>
                      <LabelList
                        dataKey="value"
                        position="right"
                        formatter={(v: any) => euroShort(Number(v))}
                        style={{ fill: "rgb(var(--gray-900))", fontSize: 12, fontWeight: 600 }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                <DataTable rows={stats.categories} nameHeader="Category" />
              </Card>

              {/* By member */}
              <Card title="Who paid what" subtitle="Each member's spending vs. the fair share">
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={stats.members} margin={{ top: 24, right: 8, bottom: 0, left: 0 }} barCategoryGap="30%">
                    <CartesianGrid vertical={false} stroke={C.grid} />
                    <XAxis dataKey="name" {...axisProps} interval={0} />
                    <YAxis {...axisProps} width={56} tickFormatter={(v) => euroShort(v)} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f5f7fb" }} />
                    {balance > 0 && (
                      <ReferenceLine
                        y={balance}
                        stroke={C.textPrimary}
                        strokeDasharray="4 4"
                      />
                    )}
                    <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={48} animationDuration={700}>
                      {stats.members.map((m) => (
                        <Cell key={m.name} fill={myName && m.name === myName ? C.series2 : C.series1} />
                      ))}
                      <LabelList
                        dataKey="value"
                        position="top"
                        formatter={(v: any) => euroShort(Number(v))}
                        style={{ fill: "rgb(var(--gray-900))", fontSize: 12, fontWeight: 600 }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-x-5 gap-y-2 mt-3 text-sm text-gray-600">
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-sm" style={{ background: C.series2 }} /> You
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-sm" style={{ background: C.series1 }} /> Other members
                  </span>
                  {balance > 0 && (
                    <span className="flex items-center gap-2">
                      <span className="w-4 border-t-2 border-dashed border-gray-700" /> Fair share {euro(balance)}
                    </span>
                  )}
                </div>
                <DataTable rows={stats.members} nameHeader="Member" />
              </Card>

              {/* Over time */}
              {stats.timeline.length > 1 && (
                <Card
                  title="Spending over time"
                  subtitle="Cumulative group total, day by day"
                  className="lg:col-span-2"
                >
                  <ResponsiveContainer width="100%" height={260}>
                    <AreaChart data={stats.timeline} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                      <defs>
                        <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={C.series1} stopOpacity={0.25} />
                          <stop offset="100%" stopColor={C.series1} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} stroke={C.grid} />
                      <XAxis dataKey="name" {...axisProps} minTickGap={24} />
                      <YAxis {...axisProps} width={56} tickFormatter={(v) => euroShort(v)} />
                      <Tooltip
                        content={<ChartTooltip />}
                        cursor={{ stroke: C.axis, strokeWidth: 1, strokeDasharray: "3 3" }}
                      />
                      <Area
                        type="monotone"
                        dataKey="value"
                        stroke={C.series1}
                        strokeWidth={2}
                        fill="url(#spendFill)"
                        dot={false}
                        activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2 }}
                        animationDuration={900}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </Card>
              )}
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Stats;
