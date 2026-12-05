import { Link } from "react-router-dom";

const columns: { title: string; links: { name: string; to: string }[] }[] = [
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
      { name: "Get started", to: "/sharespend" },
      { name: "Log in", to: "/loginpage" },
      { name: "My group", to: "/mainpage" },
    ],
  },
  {
    title: "Support",
    links: [
      { name: "Help", to: "/help" },
      { name: "Contact", to: "/contact" },
    ],
  },
];

const GitHubIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49l-.01-1.7c-2.78.62-3.37-1.36-3.37-1.36-.46-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.85.09-.66.35-1.12.64-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05a9.4 9.4 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.64 1.03 2.76 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9l-.01 2.81c0 .27.18.6.69.49A10.1 10.1 0 0 0 22 12.23C22 6.58 17.52 2 12 2z" />
  </svg>
);

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-gray-950 text-gray-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_2fr]">
          {/* Brand */}
          <div className="max-w-sm">
            <Link to="/" className="inline-flex items-center gap-3" aria-label="ShareSpend home">
              <img src="/assets/logo/icon.svg" alt="" className="w-10 h-10" />
              <span className="text-xl font-bold text-white tracking-tight">ShareSpend</span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-gray-400">
              Split expenses with friends, flatmates and travel buddies. Track who paid what and see
              who owes whom – free, no ads.
            </p>
            <Link
              to="/sharespend"
              className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-sm font-semibold text-white hover:bg-blue-500 transition"
            >
              Get started <span aria-hidden="true">→</span>
            </Link>
          </div>

          {/* Link columns */}
          <nav aria-label="Footer" className="grid grid-cols-2 sm:grid-cols-3 gap-8">
            {columns.map((col) => (
              <div key={col.title}>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">{col.title}</h3>
                <ul className="mt-4 space-y-3 text-sm">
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
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col-reverse sm:flex-row items-center justify-between gap-4 text-sm text-gray-500">
          <p>© {year} ShareSpend. All rights reserved.</p>
          <a
            href="https://github.com/sakisgit/shareSpend"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="ShareSpend on GitHub"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <GitHubIcon />
            <span>GitHub</span>
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
