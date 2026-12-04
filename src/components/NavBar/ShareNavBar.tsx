import NavMenu, { type NavItem } from "./NavMenu";

const navItems: NavItem[] = [
  { name: "Home", path: "/" },
  { name: "Stats", path: "/stats" },
  { name: "Help", path: "/help" },
];

const ShareNavBar = () => <NavMenu items={navItems} />;

export default ShareNavBar;
