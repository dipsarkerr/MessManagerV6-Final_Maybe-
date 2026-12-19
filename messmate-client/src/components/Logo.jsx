// components/Logo.jsx - MessMate logo with the name
import { Link } from "react-router-dom";

const Logo = ({ to = "/" }) => (
  <Link to={to} className="flex w-fit items-center gap-2.5 text-xl font-semibold tracking-tight">
    <img src="/logo.svg" alt="" className="h-9 w-9" /> MessMate
  </Link>
);

export default Logo;
