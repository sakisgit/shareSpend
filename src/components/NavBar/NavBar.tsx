import { Link, NavLink, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { MenuIcon, CloseIcon, LogOutIcon } from "./icons";
import useSession from "./useSession";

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

  // Right-hand actions; hidden until we know whether the user is logged in, to avoid a flash
  const actions =
    session === undefined ? null : loggedIn ? (
      <Link
        to="/logoutpage"
        className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-red-600 hover:bg-red-50 transition-colors"
      >
        <LogOutIcon size={16} />
        Log out
      </Link>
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

      {/* Desktop actions (fixed width keeps the links centred) */}
      <div className="hidden md:flex items-center justify-end gap-2 md:w-52">{actions}</div>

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
                <Link
                  to="/logoutpage"
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-red-600 ring-1 ring-red-200 hover:bg-red-50"
                >
                  <LogOutIcon size={16} />
                  Log out
                </Link>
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
