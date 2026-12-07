import NavBar from "../../NavBar/NavBar";
import { Link } from "react-router-dom";

// The same header on every page: logo left, links centred, account actions right
const Header = () => {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
        <div className="lg:w-52 shrink-0">
          <Link to="/" className="-ml-1.5 inline-flex items-center" aria-label="ShareSpend home">
            <img src="/assets/logo/logo-light.svg" alt="ShareSpend" className="h-11 w-auto dark:hidden" />
            <img src="/assets/logo/logo-on-dark.svg" alt="ShareSpend" className="h-11 w-auto hidden dark:block" />
          </Link>
        </div>
        <NavBar />
      </div>
    </header>
  );
};

export default Header;
