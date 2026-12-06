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
  `${n.toLocaleString("el-GR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
const euroShort = (n: number) =>
  n >= 1000 ? `${(n / 1000).toLocaleString("el-GR", { maximumFractionDigits: 1 })}k €` : `${Math.round(n)} €`;

const normalizeCategory = (raw: string) => {
  const s = (raw || "").trim().toLowerCase();
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "Uncategorized";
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
    <div className="bg-white rounded-2xl shadow-sm ring-1 ring-gray-100 p-5">
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className={`text-3xl font-bold tracking-tight mt-2 tabular-nums ${toneClass}`}>{value}</p>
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
  const { expenses, groupData, balance, userBalance, selectedGroup, isDataLoading } = useAppContext();

  const stats = useMemo(() => {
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
          name: new Date(day).toLocaleDateString("el-GR", { day: "numeric", month: "short" }),
          value: Math.round(running * 100) / 100,
        };
      });

    return { total, categories, members, timeline, count: items.length };
  }, [expenses]);

  const groupName = selectedGroup?.name || groupData.groupName;
  const myName = (groupData.userName || "").trim();
  const myShare = stats.total > 0 ? (groupData.userExpenses / stats.total) * 100 : 0;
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
                Spending overview for <span className="font-medium text-gray-800">{groupName}</span>
              </>
            ) : (
              "Spending overview for your group"
            )}
          </p>
        </div>

        {isDataLoading ? (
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
              Log in, pick a group and add a few expenses — your charts will show up here.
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
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatTile
                label="Group total"
                value={euro(stats.total)}
                hint={`${stats.count} expense${stats.count === 1 ? "" : "s"}`}
              />
              <StatTile label="You paid" value={euro(groupData.userExpenses)} hint={`${myShare.toFixed(0)}% of the total`} />
              <StatTile
                label="Fair share per person"
                value={euro(balance)}
                hint={`Split between ${groupData.activeUsers} members`}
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
                const scaleMax = Math.max(groupData.userExpenses, balance, 1) * 1.1;
                const paidPct = (groupData.userExpenses / scaleMax) * 100;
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
                        You paid <span className="font-semibold text-gray-900 tabular-nums">{euro(groupData.userExpenses)}</span>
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
                        style={{ fill: C.textPrimary, fontSize: 12, fontWeight: 600 }}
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
                        label={{
                          value: `Fair share ${euroShort(balance)}`,
                          position: "insideTopRight",
                          fill: C.textSecondary,
                          fontSize: 12,
                        }}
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
                        style={{ fill: C.textPrimary, fontSize: 12, fontWeight: 600 }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                <div className="flex gap-5 mt-3 text-sm text-gray-600">
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-sm" style={{ background: C.series2 }} /> You
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-sm" style={{ background: C.series1 }} /> Other members
                  </span>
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
