// hooks/useMess.jsx - the open mess: { mess, messId, isManager, reloadMess, unread, refreshUnread }
import { useContext } from "react";
import { MessContext } from "../providers/MessProvider";

const useMess = () => useContext(MessContext);

export default useMess;
