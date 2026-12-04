import NavBar from "../../NavBar/NavBar";
import { Link } from "react-router-dom";

const Header = ({ NavBarComponent = NavBar }) => {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="-ml-1.5 flex items-center shrink-0" aria-label="ShareSpend home">
          <img src="/assets/logo/logo-light.svg" alt="ShareSpend" className="h-11 w-auto" />
        </Link>

        {/* Page-specific navigation */}
        <NavBarComponent />
      </div>
    </header>
  );
};

export default Header;
