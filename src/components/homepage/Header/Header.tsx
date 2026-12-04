
import NavBar from "../../NavBar/NavBar";
import { Link } from "react-router-dom";

const Header = ({NavBarComponent= NavBar}) => {
  return (
    <header className="flex flex-col md:flex-row items-center justify-between p-4 bg-blue-600 text-white">
      {/* Logo + Brand */}
      <Link 
        className="flex items-center mb-4 md:mb-0"
        to='/'
      >
        <img
          src="/assets/logo/logo-dark.svg"
          alt="ShareSpend"
          className="h-16 md:h-20 w-auto"
        />
      </Link>

       {/* Dynamic Navigation */}
      <NavBarComponent />
    </header>
  )
}

export default Header;
