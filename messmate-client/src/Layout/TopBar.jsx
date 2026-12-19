// Layout/TopBar.jsx - sidebar button, notification bell and user menu

import { useEffect, useRef, useState } from "react";
import { FiBell, FiLogOut, FiSidebar, FiUser } from "react-icons/fi";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import useMess from "../hooks/useMess";

const TopBar = ({ onToggleSidebar }) => {
  const { user, logOut } = useAuth();
  const { messId, unread } = useMess();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // A click anywhere else closes the user menu
  useEffect(() => {
    const closeMenu = (event) => {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener("click", closeMenu);
    return () => document.removeEventListener("click", closeMenu);
  }, []);

  const itemClass = "flex w-full items-center gap-2 rounded-md px-2.5 py-2 hover:bg-mint";

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-page px-3 sm:px-5">
      <button type="button" onClick={onToggleSidebar} aria-label="Show or hide the menu" title="Show or hide the menu"
        className="grid h-9 w-9 place-items-center rounded-md hover:bg-[#eef1ee]">
        <FiSidebar size={18} />
      </button>

      <div className="flex items-center gap-2.5">
        {/* ---------- Bell ---------- */}
        <Link to={`/mess/${messId}/notifications`} aria-label={`Notifications, ${unread} unread`} title="Notifications"
          className="relative grid h-9 w-9 place-items-center rounded-full hover:bg-mint">
          <FiBell size={18} />
          {unread > 0 && (
            <span className="absolute right-0 top-0 min-w-4 rounded-full bg-error px-1 text-center text-[10px] font-semibold leading-4 text-white">
              {unread}
            </span>
          )}
        </Link>

        {/* ---------- User menu ---------- */}
        <div className="relative" ref={menuRef}>
          <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Your account" aria-expanded={menuOpen}
            className="grid h-9 w-9 place-items-center rounded-full bg-mint text-[13px] font-semibold text-dark hover:ring-2 hover:ring-primary">
            {user.name.charAt(0).toUpperCase()}
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-11 min-w-52 rounded-lg border border-line bg-white p-1.5 shadow-lg">
              <div className="mb-1 border-b border-line px-2.5 py-2 font-medium">
                {user.name}
                <small className="block font-normal text-muted">{user.email}</small>
              </div>
              <Link to={`/mess/${messId}/profile`} className={itemClass} onClick={() => setMenuOpen(false)}>
                <FiUser size={16} /> Profile
              </Link>
              <button type="button" className={itemClass} onClick={logOut}><FiLogOut size={16} /> Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopBar;
