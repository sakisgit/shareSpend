import type { ReactNode } from "react";

const Icon = ({ children }: { children: ReactNode }) => (
  <svg
    width="24"
    height="24"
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

const features: { title: string; description: string; icon: ReactNode }[] = [
  {
    title: "Track every expense",
    description: "Add an amount, a description and a category in seconds. Everyone in the group sees the same list.",
    icon: (
      <Icon>
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <line x1="8" y1="8" x2="16" y2="8" />
        <line x1="8" y1="12" x2="16" y2="12" />
        <line x1="8" y1="16" x2="12" y2="16" />
      </Icon>
    ),
  },
  {
    title: "Groups with invite codes",
    description: "Create a group for a trip or your flat and share its code – friends join in one step.",
    icon: (
      <Icon>
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </Icon>
    ),
  },
  {
    title: "Fair balances",
    description: "ShareSpend works out each person's fair share and tells you who owes and who is owed.",
    icon: (
      <Icon>
        <line x1="12" y1="3" x2="12" y2="21" />
        <path d="M5 7h14" />
        <path d="M5 7l-3 7a4 4 0 0 0 6 0z" />
        <path d="M19 7l-3 7a4 4 0 0 0 6 0z" />
      </Icon>
    ),
  },
  {
    title: "Charts & stats",
    description: "See where the money goes by category, who paid what, and how spending grows over time.",
    icon: (
      <Icon>
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </Icon>
    ),
  },
];

const Features = () => {
  return (
    <section id="features" className="bg-white py-20 md:py-28 scroll-mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">Features</p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-gray-900">
            Everything you need to share costs
          </h2>
          <p className="mt-4 text-lg text-gray-600">No spreadsheets, no awkward maths, no “I'll pay you back later”.</p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="group p-6 rounded-2xl bg-gray-50 ring-1 ring-gray-100 hover:bg-white hover:shadow-xl hover:-translate-y-1 transition duration-300"
            >
              <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20">
                {f.icon}
              </div>
              <h3 className="mt-5 text-lg font-semibold text-gray-900">{f.title}</h3>
              <p className="mt-2 text-gray-600 leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
