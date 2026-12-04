import NavMenu, { type NavItem } from "./NavMenu";

const navItems: NavItem[] = [
  { name: "Home", path: "/" },
  { name: "My group", path: "/mainpage" },
  { name: "Stats", path: "/stats" },
  { name: "Help", path: "/help" },
];

const StatsNavBar = () => <NavMenu items={navItems} />;

export default StatsNavBar;
