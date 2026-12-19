// Routes/PublicOnly.jsx - Sign in and Sign up: a logged-in user goes to My Messes instead
import { Navigate, useLocation } from "react-router-dom";
import Loading from "../components/Loading";
import useAuth from "../hooks/useAuth";

const PublicOnly = ({ children }) => {
  const { user, loading } = useAuth();
  const from = useLocation().state?.from || "";
  if (loading) return <Loading />;
  // Somebody who opened an invitation link (/join/CODE) continues there after signing in
  if (user) return <Navigate to={from.startsWith("/join/") ? from : "/messes"} replace />;
  return children;
};

export default PublicOnly;
