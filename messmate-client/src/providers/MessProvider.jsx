// providers/MessProvider.jsx
// Keeps the open mess (from the address /mess/:messId), the user's role in it
// and the number of unread notifications.

import { createContext, useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { getMess } from "../api/messApi";
import { getUnreadCount } from "../api/notificationApi";
import Loading from "../components/Loading";
import useFetch from "../hooks/useFetch";
import { showError } from "../utils/alerts";

export const MessContext = createContext();

const MessProvider = ({ children }) => {
  const { messId } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { data: mess, error, reload: reloadMess } = useFetch(() => getMess(messId), [messId]);
  const [unread, setUnread] = useState(0);

  // Not a member (or the mess was deleted): go back to My Messes
  useEffect(() => {
    if (!error) return;
    showError(error);
    navigate("/messes", { replace: true });
  }, [error, navigate]);

  // The unread number is loaded again every time another page opens
  const refreshUnread = useCallback(() => {
    getUnreadCount().then((result) => setUnread(result.unread)).catch(() => {});
  }, []);
  useEffect(refreshUnread, [pathname, refreshUnread]);

  if (!mess || mess.id !== messId) return <Loading />;

  const value = { mess, messId, isManager: mess.role === "manager", reloadMess, unread, refreshUnread };
  return <MessContext.Provider value={value}>{children}</MessContext.Provider>;
};

export default MessProvider;
