import { Link, NavLink, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { MenuIcon, CloseIcon, LogOutIcon, SettingsIcon, UsersIcon } from "./icons";
import useSession from "../../hooks/useSession";

interface NavItem {
  name: string;
  path: string;
  /** Only shown when logged in */
  auth?: boolean;
}

// One navigation for every page, so the menu never jumps around
const NAV_ITEMS: NavItem[] = [
  { name: "Home", path: "/" },
  { name: "My group", path: "/mainpage", auth: true },
  { name: "Stats", path: "/stats" },
  { name: "Help", path: "/help" },
  { name: "Contact", path: "/contact" },
];

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
    isActive ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
  }`;

const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
  `block px-4 py-3 text-base font-medium transition-colors duration-150 ${
    isActive ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-gray-50"
  }`;

const Avatar = ({ initial }: { initial: string }) => (
  <span className="w-9 h-9 shrink-0 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-sm font-bold flex items-center justify-center">
    {initial}
  </span>
);

// Avatar button with a small dropdown: who is logged in, a shortcut to the group, and log out
const AccountMenu = ({ email, initial }: { email: string; initial: string }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Account menu"
        aria-expanded={open}
        className={`flex items-center gap-1.5 p-1 pr-2 rounded-full transition-colors ${
          open ? "bg-gray-100" : "hover:bg-gray-100"
        }`}
      >
        <Avatar initial={initial} />
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`text-gray-500 transition-transform ${open ? "rotate-180" : ""}`}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl ring-1 ring-gray-200 overflow-hidden z-50">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-xs text-gray-500">Signed in as</p>
            <p className="text-sm font-semibold text-gray-900 truncate">{email}</p>
          </div>
          <div className="py-1" onClick={() => setOpen(false)}>
            <Link to="/mainpage" className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">
              <UsersIcon size={16} />
              My group
            </Link>
            <Link
              to="/mainpage#settings"
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <SettingsIcon size={16} />
              Settings
            </Link>
          </div>
          <div className="py-1 border-t border-gray-100">
            <Link
              to="/logoutpage"
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <LogOutIcon size={16} />
              Log out
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

const NavBar = () => {
  const session = useSession();
  const loggedIn = !!session;
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  const items = NAV_ITEMS.filter((item) => !item.auth || loggedIn);

  // Close the mobile menu on navigation and on outside click
  useEffect(() => setIsOpen(false), [location.pathname]);
  useEffect(() => {
    if (!isOpen) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [isOpen]);

  const email = session?.user?.email ?? "";
  const initial = (email.charAt(0) || "?").toUpperCase();

  // Right-hand actions; hidden until we know whether the user is logged in, to avoid a flash
  const actions =
    session === undefined ? null : loggedIn ? (
      <AccountMenu email={email} initial={initial} />
    ) : (
      <>
        <Link
          to="/loginpage"
          className="px-3.5 py-2 rounded-lg text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 transition-colors"
        >
          Log in
        </Link>
        <Link
          to="/sharespend"
          className="px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-colors"
        >
          Get started
        </Link>
      </>
    );

  return (
    <div ref={menuRef} className="flex-1 flex items-center justify-end md:justify-between">
      {/* Desktop links */}
      <ul className="hidden md:flex items-center gap-1 mx-auto">
        {items.map((item) => (
          <li key={item.path}>
            <NavLink to={item.path} end className={linkClass}>
              {item.name}
            </NavLink>
          </li>
        ))}
      </ul>

      {/* Desktop actions (fixed width on large screens keeps the links centred) */}
      <div className="hidden md:flex items-center justify-end gap-2 lg:w-52">{actions}</div>

      {/* Mobile toggle */}
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
        className="md:hidden p-2 -mr-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
      >
        {isOpen ? <CloseIcon size={24} /> : <MenuIcon size={24} />}
      </button>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden absolute left-0 right-0 top-full bg-white border-b border-gray-200 shadow-lg z-50">
          <ul className="max-w-6xl mx-auto py-2">
            {items.map((item) => (
              <li key={item.path}>
                <NavLink to={item.path} end className={mobileLinkClass}>
                  {item.name}
                </NavLink>
              </li>
            ))}
          </ul>
          {session !== undefined && (
            <div className="px-4 py-3 border-t border-gray-100 flex gap-2">
              {loggedIn ? (
                <div className="flex-1 flex items-center gap-3 min-w-0">
                  <Avatar initial={initial} />
                  <p className="flex-1 min-w-0 text-sm font-medium text-gray-700 truncate">{email}</p>
                  <Link
                    to="/mainpage#settings"
                    onClick={() => setIsOpen(false)}
                    aria-label="Settings"
                    title="Settings"
                    className="shrink-0 p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                  >
                    <SettingsIcon size={18} />
                  </Link>
                  <Link
                    to="/logoutpage"
                    className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-red-600 hover:bg-red-50"
                  >
                    <LogOutIcon size={16} />
                    Log out
                  </Link>
                </div>
              ) : (
                <>
                  <Link
                    to="/loginpage"
                    className="flex-1 text-center px-4 py-2.5 rounded-lg text-sm font-medium text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/sharespend"
                    className="flex-1 text-center px-4 py-2.5 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700"
                  >
                    Get started
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NavBar;
