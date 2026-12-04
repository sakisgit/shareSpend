import { NavLink, useLocation } from "react-router-dom";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MenuIcon, CloseIcon } from "./icons";

export interface NavItem {
  name: string;
  path: string;
  icon?: ReactNode;
  /** Render as a filled call-to-action button instead of a plain link */
  cta?: boolean;
}

const desktopLinkClass = (item: NavItem, isActive: boolean) => {
  const base =
    "flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-150";
  if (item.cta) return `${base} bg-blue-600 text-white hover:bg-blue-700 shadow-sm`;
  return isActive
    ? `${base} bg-blue-50 text-blue-700`
    : `${base} text-gray-600 hover:text-gray-900 hover:bg-gray-100`;
};

const mobileLinkClass = (item: NavItem, isActive: boolean) => {
  const base = "flex items-center gap-3 px-4 py-3 text-base font-medium transition-colors duration-150";
  if (item.cta) return `${base} text-blue-700 hover:bg-blue-50`;
  return isActive
    ? `${base} bg-blue-50 text-blue-700`
    : `${base} text-gray-700 hover:bg-gray-50`;
};

const NavMenu = ({ items }: { items: NavItem[] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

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

  return (
    <nav ref={menuRef} className="relative">
      {/* Desktop */}
      <ul className="hidden md:flex items-center gap-1">
        {items.map((item) => (
          <li key={item.path}>
            <NavLink to={item.path} end className={({ isActive }) => desktopLinkClass(item, isActive)}>
              {item.icon}
              <span>{item.name}</span>
            </NavLink>
          </li>
        ))}
      </ul>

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

      {/* Mobile dropdown */}
      {isOpen && (
        <ul className="md:hidden absolute right-0 top-full mt-3 w-60 bg-white rounded-xl shadow-xl ring-1 ring-gray-200 overflow-hidden py-1 z-50">
          {items.map((item) => (
            <li key={item.path}>
              <NavLink to={item.path} end className={({ isActive }) => mobileLinkClass(item, isActive)}>
                {item.icon}
                <span>{item.name}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
};

export default NavMenu;
