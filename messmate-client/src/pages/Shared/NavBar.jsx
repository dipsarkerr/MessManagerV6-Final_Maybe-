// pages/Shared/NavBar.jsx - navbar of the public pages (stays at the top while scrolling)
import { FiArrowRight } from "react-icons/fi";
import { Link } from "react-router-dom";
import Logo from "../../components/Logo";
import useAuth from "../../hooks/useAuth";

const LINKS = [["Features", "/#features"], ["How it works", "/#how-it-works"], ["FAQ", "/#faq"]];

const NavBar = () => {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-page">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 md:px-10 md:py-5">
        <Logo />
        <nav className="hidden gap-8 md:flex" aria-label="Site">
          {LINKS.map(([label, to]) => (
            <Link key={to} to={to} className="font-medium text-muted hover:text-base-content">{label}</Link>
          ))}
        </nav>
        {user ? (
          <Link to="/messes" className="btn btn-primary">My Messes <FiArrowRight size={16} /></Link>
        ) : (
          <div className="flex items-center gap-1 whitespace-nowrap">
            <Link to="/login" className="rounded-md px-2.5 py-2 font-medium hover:bg-sand sm:px-4">Sign in</Link>
            <Link to="/register" className="btn btn-primary max-sm:px-3">
              Sign up <FiArrowRight size={16} className="max-sm:hidden" />
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};

export default NavBar;
