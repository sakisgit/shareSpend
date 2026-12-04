import { LogOutIcon } from "./icons";
import NavMenu, { type NavItem } from "./NavMenu";

const navItems: NavItem[] = [
  { name: "Home", path: "/" },
  { name: "My group", path: "/mainpage" },
  { name: "Stats", path: "/stats" },
  { name: "Log out", path: "/logoutpage", icon: <LogOutIcon size={16} /> },
];

const MainNavBar = () => <NavMenu items={navItems} />;

export default MainNavBar;
