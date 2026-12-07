import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import Header from "../homepage/Header/Header";
import Footer from "../homepage/Footer/Footer";

const Icon = ({ children }: { children: ReactNode }) => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

interface Guide {
  id: string;
  title: string;
  summary: string;
  icon: ReactNode;
  steps: ReactNode[];
  tip?: ReactNode;
}

const guides: Guide[] = [
  {
    id: "getting-started",
    title: "Getting started",
    summary: "Create an account, log in and find your way around.",
    icon: (
      <Icon>
        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
        <polyline points="10 17 15 12 10 7" />
        <line x1="15" y1="12" x2="3" y2="12" />
      </Icon>
    ),
    steps: [
      <>
        New here? Click <strong>Get started</strong>, then <strong>Create account</strong>. Already have one? Click <strong>Log in</strong>.
      </>,
      <>Enter your email and password. Tick “Remember me” to stay signed in on this device.</>,
      <>
        You land on <strong>My group</strong> – the page where you manage groups and expenses.
      </>,
      <>
        To sign out, use <strong>Log out</strong> in the menu.
      </>,
    ],
  },
  {
    id: "groups",
    title: "Groups",
    summary: "Create a group or join one with its password.",
    icon: (
      <Icon>
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </Icon>
    ),
    steps: [
      <>
        On <strong>My group</strong>, click <strong>+ Create Group</strong>, give it a name and the number of
        members.
      </>,
      <>
        Open <strong>Group Details</strong> to see the group's <strong>password</strong> and share it with your
        friends.
      </>,
      <>
        Friends click <strong>→ Join Group</strong> and enter that password.
      </>,
      <>
        In <strong>My Groups</strong>, click a group to make it <strong>Active</strong> – everything you see and
        add applies to the active group.
      </>,
    ],
    tip: (
      <>
        To leave a group, select it and click <strong>← Leave</strong>.
      </>
    ),
  },
  {
    id: "expenses",
    title: "Adding expenses",
    summary: "Log what you paid for the group.",
    icon: (
      <Icon>
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <line x1="12" y1="8" x2="12" y2="16" />
        <line x1="8" y1="12" x2="16" y2="12" />
      </Icon>
    ),
    steps: [
      <>Make sure the right group is active.</>,
      <>
        In <strong>Add Expenses</strong>, fill in the <strong>amount</strong>, a short{" "}
        <strong>description</strong> and a <strong>category</strong> (e.g. Food, Transport).
      </>,
      <>
        Click <strong>+ Add Expense</strong>. It appears in the group's expense list straight away.
      </>,
      <>Made a mistake? Delete the expense from the list and add it again.</>,
    ],
    tip: <>Use the same category names each time – that keeps your stats tidy.</>,
  },
  {
    id: "balances",
    title: "Balances & stats",
    summary: "See who owes what and where the money goes.",
    icon: (
      <Icon>
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </Icon>
    ),
    steps: [
      <>
        Each person's <strong>fair share</strong> is the group total divided by the number of members.
      </>,
      <>
        If you paid <strong>more</strong> than your fair share, you are owed the difference. If you paid{" "}
        <strong>less</strong>, you owe it.
      </>,
      <>
        Open <strong>Stats</strong> for charts: spending by category, who paid what, and spending over time.
      </>,
    ],
    tip: (
      <>
        Example: 4 people, 400 € total → fair share 100 €. If you paid 150 €, you are owed <strong>50 €</strong>.
      </>
    ),
  },
];

const faqs: { q: string; a: ReactNode }[] = [
  {
    q: "How do I create an account?",
    a: (
      <>
        Go to <Link to="/signup" className="text-blue-600 hover:underline">Create account</Link>, enter your email
        and a password, then open the confirmation link we email you.
      </>
    ),
  },
  {
    q: "Why can't I add an expense?",
    a: "You need an active group first. Create a group or join one, then select it in My Groups.",
  },
  {
    q: "Where do I find the password to invite friends?",
    a: "Select the group and look in Group Details – the group password is shown there.",
  },
  {
    q: "Can I be in more than one group?",
    a: "Yes. All your groups are listed in My Groups – click one to switch to it.",
  },
  {
    q: "Is ShareSpend free?",
    a: "Yes, completely free and without ads.",
  },
];

const HelpPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />

      <main className="flex-1">
        {/* Intro */}
        <section className="bg-gradient-to-b from-blue-50/70 to-gray-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-14 pb-10 text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">Help center</p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-gray-900">
              How can we help?
            </h1>
            <p className="mt-4 text-lg text-gray-600">
              Everything you need to know to start sharing expenses with ShareSpend.
            </p>

            {/* Quick links */}
            <nav aria-label="Help topics" className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-3 text-left">
              {guides.map((g) => (
                <a
                  key={g.id}
                  href={`#${g.id}`}
                  className="group p-4 rounded-xl bg-white ring-1 ring-gray-200 hover:ring-blue-300 hover:shadow-md transition"
                >
                  <span className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    {g.icon}
                  </span>
                  <span className="mt-3 block font-semibold text-gray-900">{g.title}</span>
                  <span className="mt-1 block text-sm text-gray-500">{g.summary}</span>
                </a>
              ))}
            </nav>
          </div>
        </section>

        {/* Guides */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
          {guides.map((g) => (
            <section
              key={g.id}
              id={g.id}
              className="scroll-mt-24 bg-white rounded-2xl ring-1 ring-gray-200 shadow-sm p-6 sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20">
                  {g.icon}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900">{g.title}</h2>
              </div>

              <ol className="mt-6 space-y-4">
                {g.steps.map((step, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="shrink-0 w-7 h-7 rounded-full bg-blue-50 text-blue-700 text-sm font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <p className="pt-0.5 text-gray-700 leading-relaxed">{step}</p>
                  </li>
                ))}
              </ol>

              {g.tip && (
                <p className="mt-6 px-4 py-3 rounded-xl bg-yellow-50 ring-1 ring-yellow-200 text-sm text-yellow-900">
                  <span className="font-semibold">Tip: </span>
                  {g.tip}
                </p>
              )}
            </section>
          ))}
        </div>

        {/* FAQ */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-10">
          <h2 className="text-2xl font-bold text-gray-900">Frequently asked questions</h2>
          <div className="mt-6 divide-y divide-gray-200 bg-white rounded-2xl ring-1 ring-gray-200 shadow-sm">
            {faqs.map((f) => (
              <details key={f.q} className="group px-6 py-4">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-medium text-gray-900 [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-xl leading-none text-gray-400 transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 text-gray-600 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Still need help */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-16">
          <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-8 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left shadow-lg">
            <div>
              <h2 className="text-xl font-bold text-white">Still need help?</h2>
              <p className="mt-1 text-blue-100">Send us a message and we'll get back to you.</p>
            </div>
            <Link
              to="/contact"
              className="palette-light shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-yellow-400 text-gray-900 font-semibold hover:bg-yellow-300 transition shadow"
            >
              Contact us <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default HelpPage;
