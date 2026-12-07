import { Link } from "react-router-dom";
import useSession from "../../../hooks/useSession";

// The author's portfolio, linked from the bottom bar
const PORTFOLIO_URL = "https://sakisdevlab.vercel.app";

type Column = { title: string; links: { name: string; to: string }[] };

const support: Column = {
  title: "Support",
  links: [
    { name: "Help", to: "/help" },
    { name: "Contact", to: "/contact" },
  ],
};

// Logged out: the landing page sections and how to sign up
const guestColumns: Column[] = [
  {
    title: "Product",
    links: [
      { name: "Features", to: "/#features" },
      { name: "How it works", to: "/#how-it-works" },
      { name: "Stats", to: "/stats" },
    ],
  },
  {
    title: "Account",
    links: [
      { name: "Create account", to: "/signup" },
      { name: "Log in", to: "/loginpage" },
    ],
  },
  support,
];

// Logged in: the pages the user actually works in
const memberColumns: Column[] = [
  {
    title: "App",
    links: [
      { name: "Home", to: "/" },
      { name: "My group", to: "/mainpage" },
      { name: "Stats", to: "/stats" },
    ],
  },
  {
    title: "Account",
    links: [
      { name: "Settings", to: "/settings" },
      { name: "Log out", to: "/logoutpage" },
    ],
  },
  support,
];

const PortfolioIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);

const Footer = () => {
  const year = new Date().getFullYear();
  const session = useSession();
  const loggedIn = !!session;
  // Until the session is known, leave out the account links so nothing flashes
  const columns = loggedIn ? memberColumns : guestColumns.filter((c) => session === null || c.title !== "Account");

  return (
    <footer className="palette-light bg-gray-950 text-gray-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-4 sm:pt-8">
        <div className="grid gap-4 md:gap-10 md:grid-cols-[1fr_2fr]">
          {/* Brand */}
          <div className="max-w-xs">
            <Link to="/" className="inline-flex items-center gap-2" aria-label="ShareSpend home">
              <img src="/assets/logo/icon.svg" alt="" className="w-7 h-7" />
              <span className="text-base font-bold text-white tracking-tight">ShareSpend</span>
            </Link>
            <p className="hidden sm:block mt-2 text-sm text-gray-400">Split expenses with friends and see who owes whom – free, no ads.</p>
          </div>

          {/* Link columns */}
          <nav aria-label="Footer" className="grid grid-cols-3 gap-4 sm:gap-8">
            {columns.map((col) => (
              <div key={col.title} className="min-w-0">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">{col.title}</h3>
                <ul className="mt-1.5 space-y-1 text-sm">
                  {col.links.map((l) => (
                    <li key={l.name}>
                      <Link to={l.to} className="text-gray-300 hover:text-white transition-colors">
                        {l.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom bar */}
        <div className="mt-5 pt-3 border-t border-white/10 flex flex-col-reverse sm:flex-row items-center justify-between gap-1.5 text-xs text-gray-500">
          <p>© {year} ShareSpend. All rights reserved.</p>
          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <PortfolioIcon />
            <span>Developer portfolio</span>
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
