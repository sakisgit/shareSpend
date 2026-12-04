import NavMenu, { type NavItem } from "./NavMenu";

const navItems: NavItem[] = [
  { name: "Home", path: "/" },
  { name: "Stats", path: "/stats" },
  { name: "Contact", path: "/contact" },
  { name: "Get started", path: "/sharespend", cta: true },
];

const NavBar = () => <NavMenu items={navItems} />;

export default NavBar;
