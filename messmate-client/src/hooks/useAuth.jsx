// hooks/useAuth.jsx - the logged-in user: { user, loading, signIn, signUp, logOut, setUser }
import { useContext } from "react";
import { AuthContext } from "../providers/AuthProvider";

const useAuth = () => useContext(AuthContext);

export default useAuth;
